import {createClient} from '@sanity/client'
import {documentEventHandler} from '@sanity/functions'

export const handler = documentEventHandler(async ({context, event}) => {
  const client = createClient({
    ...context.clientOptions,
    apiVersion: 'vX',
    useCdn: false,
  })
  const {data} = event
  const {local} = context // local is true when running locally

  console.log(`🎨 Style Guide Function triggered for document: ${data._id}`)
  console.log('Document type received:', data._type)
  console.log('Full event data:', JSON.stringify(event, null, 2))
  console.log('Context:', JSON.stringify(context, null, 2))

  // Only process if this is a metExhibition document
  if (data._type !== 'metExhibition') {
    console.log('Skipping: Not a metExhibition document')
    return
  }

  // Check if description field exists
  if (!data.description) {
    console.log('Skipping: No description field found')
    return
  }

  try {
    // Step 1: Get the style guide content
    const styleGuide = await client.fetch(
      '*[_type == "styleGuide" && key == "met-style-guide"][0].content',
    )

    if (!styleGuide) {
      console.log('Warning: No style guide found')
      return
    }

    // Clean the style guide content to avoid template variable issues
    const cleanedStyleGuide = styleGuide.replace(/:/g, '\\:')

    console.log('📝 Running AI style guide check...')

    // Step 2: Run AI action to get the corrected text
    const result = await client.agent.action.transform({
      noWrite: local ? true : false, // if local, don't write to document
      instructionParams: {
        field: {
          type: 'field',
          path: 'description',
        },
      },
      instruction: `Review this text for The Metropolitan Museum of Art's inclusive language guidelines:

${cleanedStyleGuide}

Return the corrected text, maintaining the original meaning while using The Met's approved style and inclusive language standards.`,
      target: {
        path: 'description',
      },
      documentId: data._id,
      schemaId: '_.schemas.default',
      forcePublishedWrite: false, // We want to create versions, not publish directly
    })

    console.log('✅ AI analysis complete')

    // Step 3: Check if changes were made
    if (!result || result.description === data.description) {
      console.log('No style changes needed')
      return
    }

    console.log(
      local
        ? 'Style guide corrections (LOCAL TEST MODE - Content Lake not updated):'
        : 'Style guide corrections applied:',
      result.description,
    )

    console.log(`📝 Changes: ${data.description.length} → ${result.description.length} characters`)

    if (!local) {
      // Step 4: Create a NEW document version in a content release
      const releaseId = process.env.SANITY_RELEASE_ID || 'style-guide-updates'

      // First, create the corrected document as a draft
      const correctedDoc = {
        ...data,
        description: result.description,
        _metaStyleGuideApplied: {
          appliedAt: new Date().toISOString(),
          originalDescription: data.description,
          correctedDescription: result.description,
          functionVersion: '1.0.0',
        },
      }

      // Create the corrected version as a draft first
      await client.createOrReplace(correctedDoc)

      console.log(`📋 Created style-corrected version for release: ${releaseId}`)
      console.log(`🎯 Review changes in Studio and publish when ready`)
    }
  } catch (error) {
    console.error('❌ Error applying style guide:', error)
    // Don't throw - we don't want to break the document save
  }
})
