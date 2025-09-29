import {defineConfig} from 'sanity'
import {structureTool} from 'sanity/structure'
import {visionTool} from '@sanity/vision'
import {assist, defineAssistFieldAction, defineAssistFieldActionGroup} from '@sanity/assist'
import {useMemo} from 'react'
import {useClient} from 'sanity'
import {schemaTypes} from './src/schemaTypes'
import {documentActions} from './src/documentActions'

export default defineConfig({
  name: 'default',
  title: 'Panel Demos',

  projectId: 'rkxqwaf7',
  dataset: 'production',
  advancedVersionControl: {
    enabled: true,
  },

  plugins: [
    structureTool(),
    visionTool(),
    assist({
      fieldActions: {
        title: 'Custom Actions',
        useFieldActions: (props) => {
          const {
            documentSchemaType,
            actionType,
            schemaId,
            getDocumentValue,
            getConditionalPaths,
            documentIdForAction,
            path,
            schemaType,
          } = props
          const client = useClient({apiVersion: 'vX'})

          return useMemo(() => {
            if (actionType === 'field') {
              return [
                defineAssistFieldActionGroup({
                  title: 'General',
                  children: [
                    defineAssistFieldAction({
                      title: 'Fix spelling',
                      onAction: async () => {
                        // Get the document to find its _type
                        const doc = await client.getDocument(documentIdForAction)
                        await client.agent.action.transform({
                          schemaId,
                          documentId: documentIdForAction,
                          instruction: 'fix any spelling mistakes',
                          instructionParams: {
                            field: {type: 'field', path},
                          },
                          target: {path},
                          conditionalPaths: {paths: getConditionalPaths()},
                        })
                      },
                    }),
                    defineAssistFieldAction({
                      title: 'Suggest Target Audience',
                      onAction: async () => {
                        // Only show for Mejuri Grid Interrupter targetAudience field
                        if (
                          documentSchemaType.name === 'mejuriGridInterrupter' &&
                          path.join('.') === 'targetAudience'
                        ) {
                          // Fetch existing PLP documents to provide real options
                          const plpPages = await client.fetch(`
                            *[_type == "mejuriProductListingPage" && active == true] {
                              title,
                              slug,
                              category,
                              tags,
                              priority,
                              description
                            }
                          `)

                          const availablePages = plpPages
                            .map(
                              (page: any) =>
                                `${page.slug} (${page.title}) - Tags: ${page.tags?.join(', ') || 'none'} - Category: ${page.category}`,
                            )
                            .join('\n')

                          await client.agent.action.generate({
                            schemaId,
                            targetDocument: {
                              operation: 'createIfNotExists',
                              _id: documentIdForAction,
                              _type: documentSchemaType.name,
                              initialValues: getDocumentValue(),
                            },
                            instruction: `
                              Analyze the campaign story content to suggest relevant target audience tags for Mejuri jewelry brand.

                              Document type: ${documentSchemaType.name}
                              Field: ${schemaType.title} (${path.join('.')})
                              Current document: $doc
                              Current field value: $field

                              ANALYZE THE CAMPAIGN STORY FOR:
                              - Gender mentions (women, men, non-binary, or universal appeal)
                              - Occasions (mothers-day, valentines-day, engagement, wedding, anniversary, birthday, graduation)
                              - Style preferences (minimalist, statement, everyday, special-occasion)
                              - Relationship context (partners, mothers, self-gifting)

                              MEJURI BRAND CONTEXT:
                              - Primarily women-focused but growing men's collection
                              - Emphasis on everyday luxury and self-expression
                              - Strong focus on gifting and meaningful moments

                              AVAILABLE TAGS: women, men, non-binary, mothers-day, valentines-day, engagement, wedding, anniversary, birthday, graduation, minimalist, statement, everyday, special-occasion

                              Return an array of relevant tags based on the campaign story analysis.
                            `,
                            instructionParams: {
                              doc: {type: 'document'},
                              field: {type: 'field', path},
                            },
                            target: {path},
                            conditionalPaths: {paths: getConditionalPaths()},
                          })
                        }
                      },
                    }),
                    defineAssistFieldAction({
                      title: 'Suggest PLPs',
                      onAction: async () => {
                        // Only run on mejuriGridInterrupter documents
                        if (documentSchemaType.name !== 'mejuriGridInterrupter') {
                          return
                        }

                        // Fetch existing PLP documents to provide real options
                        const plpPages = await client.fetch(`
                          *[_type == "mejuriProductListingPage" && active == true] | order(priority desc, title asc) {
                            title,
                            slug,
                            category,
                            tags,
                            priority,
                            description
                          }
                        `)

                        const availablePagesList = plpPages
                          .map(
                            (page: any) =>
                              `"${page.slug}" - ${page.title} (${page.category}) - Tags: ${page.tags?.join(', ') || 'none'}`,
                          )
                          .join('\n')

                        await client.agent.action.generate({
                          schemaId,
                          targetDocument: {
                            operation: 'createIfNotExists',
                            _id: documentIdForAction,
                            _type: documentSchemaType.name,
                            initialValues: getDocumentValue(),
                          },
                          instruction: `Analyze the campaign content and target audience to suggest Product Listing Page placements for Mejuri.

                          Document: $doc
                          Campaign story: Look at the campaignStory field
                          Target audience: Look at the targetAudience field

                          IMPORTANT: You can ONLY suggest pages from this exact list of available Product Listing Pages:

                          ${availablePagesList}

                          PLACEMENT LOGIC:

                          OCCASION-BASED RULES:
                          - Mother's Day → EXCLUDE /mens/all, INCLUDE /womens/all, /necklaces, /rings
                          - Valentine's Day → INCLUDE both genders if romantic, focus on /rings, /necklaces
                          - Engagement → ALWAYS include /engagement, /wedding, /rings regardless of gender
                          - Wedding → ALWAYS include /wedding, /rings, /necklaces
                          - Anniversary → Include /rings, /necklaces, /diamonds

                          PRODUCT-SPECIFIC RULES:
                          - Mentions of specific jewelry types → include those category pages
                          - Gold mentions → include /gold
                          - Diamond mentions → include /diamonds
                          - Pearl mentions → include /pearls
                          - Minimalist style → favor /silver, /gold over /diamonds
                          - Statement pieces → favor /diamonds, special collections

                          GENDER RULES:
                          - Women-focused content → exclude /mens/all unless explicitly inclusive
                          - Men-focused content → include /mens/all, limit women's categories
                          - Universal/inclusive content → include both gender pages

                          PRIORITY ASSIGNMENT:
                          - High: Perfect match (occasion + product type + gender alignment)
                          - Medium: Good match (2 out of 3 criteria match)
                          - Low: Possible match (1 criterion matches)

                          STRICT REQUIREMENT: The "page" field in each suggestion MUST be exactly one of the slug values from the available pages list above. Do not invent new pages.

                          Return an array of objects with:
                          - page: MUST be exactly a slug from the available pages (e.g., "/womens/all", "/rings")
                          - reasoning: Brief explanation why this page matches the campaign
                          - priority: "high", "medium", or "low"`,
                          instructionParams: {
                            doc: {type: 'document'},
                          },
                          target: {path: ['suggestedPlacements']},
                          conditionalPaths: {paths: getConditionalPaths()},
                        })
                      },
                    }),
                  ],
                }),
                defineAssistFieldActionGroup({
                  title: 'Style',
                  children: [
                    defineAssistFieldAction({
                      title: 'Check Inclusive Language',
                      onAction: async () => {
                        // Get the inclusive language style guide content from Sanity
                        const styleGuide = await client.fetch(
                          '*[_type == "styleGuide" && key == "met-style-guide"][0].content',
                        )
                        console.log('Style guide content:', styleGuide)

                        // Debug: Check what style guides exist
                        const allStyleGuides = await client.fetch(
                          '*[_type == "styleGuide"]{title, key, content}',
                        )
                        console.log('All style guides:', allStyleGuides)

                        const cleanedStyleGuide = (
                          styleGuide ||
                          'No style guide found. Apply general inclusive language best practices.'
                        ).replace(/:/g, '\\:') // Escape colons that create template variables like :30

                        const instructionText =
                          "Review this text for The Metropolitan Museum of Art's inclusive language guidelines:\n\n" +
                          cleanedStyleGuide +
                          "\n\nReturn the corrected text, maintaining the original meaning while using The Met's approved style and inclusive language standards."

                        if (actionType === 'field') {
                          await client.agent.action.transform({
                            schemaId,
                            documentId: documentIdForAction,
                            instruction: instructionText,
                            instructionParams: {
                              field: {type: 'field', path},
                            },
                            target: {path},
                            conditionalPaths: {paths: getConditionalPaths()},
                          })
                        }
                      },
                    }),
                  ],
                }),
              ]
            }
            return []
          }, [
            client,
            documentSchemaType,
            schemaId,
            getDocumentValue,
            getConditionalPaths,
            documentIdForAction,
            actionType,
            path,
            schemaType,
          ])
        },
      },
    }),
  ],

  schema: {
    types: schemaTypes,
  },

  document: {
    actions: (prev, context) => {
      // List of document types that have smart publish workflow
      const smartPublishEnabledTypes = ['metExhibition']

      // Safely get document type name
      let documentType: string | undefined

      try {
        if (typeof context.schemaType === 'string') {
          documentType = context.schemaType
        } else if (context.schemaType && (context.schemaType as any).name) {
          documentType = (context.schemaType as any).name
        }
      } catch {
        // If anything fails, just return the original actions
        return prev
      }

      if (!documentType || !smartPublishEnabledTypes.includes(documentType)) {
        return prev
      }

      // For smart publish enabled documents, replace the default publish action
      // with our smart publish action
      const filteredActions = prev.filter((action) => action.action !== 'publish')

      return [
        ...documentActions, // Our smart publish action
        ...filteredActions, // Keep other default actions (duplicate, delete, etc.)
      ]
    },
  },
})
