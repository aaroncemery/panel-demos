import React, {useState, useEffect} from 'react'
import {useDocumentOperation, DocumentActionComponent, useClient} from 'sanity'
import {useToast} from '@sanity/ui'
import {CheckmarkIcon, PublishIcon} from '@sanity/icons'

// Define the style guide status type
type StyleGuideStatus = 'pending' | 'applied' | 'published'

// Define the shape of documents with style guide metadata
interface StyleGuideDocument {
  _metaStyleGuideApplied?: {
    appliedAt?: string
    status?: StyleGuideStatus
  }
  description?: string
}

export const publishWithStyleGuide: DocumentActionComponent = (props) => {
  const {id, type, draft, onComplete} = props

  // Always call all hooks first - never conditionally call hooks
  const {patch, publish} = useDocumentOperation(id, type)
  const client = useClient({apiVersion: 'vX'})
  const toast = useToast()
  const [isProcessing, setIsProcessing] = useState(false)

  // Determine current style guide status (with safe defaults)
  const draftDoc = (draft as StyleGuideDocument) || {}
  const currentStatus: StyleGuideStatus = draftDoc._metaStyleGuideApplied?.status || 'pending'

  // Check if style guide was applied recently (within 10 minutes)
  const appliedAt = draftDoc._metaStyleGuideApplied?.appliedAt
  const isRecentlyApplied = appliedAt && Date.now() - new Date(appliedAt).getTime() < 10 * 60 * 1000

  // Check if content has changed since AI was applied
  const lastCorrectedDescription = draftDoc._metaStyleGuideApplied?.correctedDescription
  const currentDescription = draftDoc.description
  const contentHasChanged =
    currentStatus === 'applied' &&
    lastCorrectedDescription !== undefined &&
    currentDescription !== lastCorrectedDescription

  // Reset to pending if:
  // 1. Too much time has passed, OR
  // 2. Content has been modified since AI was applied
  const effectiveStatus =
    currentStatus === 'applied' && (!isRecentlyApplied || contentHasChanged)
      ? 'pending'
      : currentStatus

  // Always call useEffect hook (with safe guards)
  useEffect(() => {
    if (isProcessing && !draft && effectiveStatus === 'applied') {
      setIsProcessing(false)
    }
  }, [draft, isProcessing, effectiveStatus])

  // NOW do conditional returns after all hooks are called
  // Only show for metExhibition documents
  if (type !== 'metExhibition') {
    return null
  }

  // Only show if there's a draft
  if (!draft) {
    return null
  }

  const applyStyleGuideAction = async () => {
    setIsProcessing(true)

    try {
      // If no description to check, skip style guide and allow publish
      if (!draftDoc.description) {
        patch.execute([
          {
            set: {
              '_metaStyleGuideApplied.status': 'applied' as StyleGuideStatus,
              '_metaStyleGuideApplied.appliedAt': new Date().toISOString(),
            },
          },
        ])
        toast.push({
          status: 'info',
          title: 'No description to check',
          description: 'Ready to publish!',
        })
        setIsProcessing(false)
        onComplete()
        return
      }

      // Get the style guide
      const styleGuide = await client.fetch(
        '*[_type == "styleGuide" && key == "met-style-guide"][0].content',
      )

      if (!styleGuide) {
        // No style guide configured, but allow publish anyway
        patch.execute([
          {
            set: {
              '_metaStyleGuideApplied.status': 'applied' as StyleGuideStatus,
              '_metaStyleGuideApplied.appliedAt': new Date().toISOString(),
            },
          },
        ])
        toast.push({
          status: 'warning',
          title: 'No style guide found',
          description: 'Style guide not configured. Ready to publish!',
        })
        setIsProcessing(false)
        onComplete()
        return
      }

      // Run style guide check
      toast.push({
        status: 'info',
        title: 'Running style guide check...',
        description: 'This may take a moment',
      })

      const cleanedStyleGuide = styleGuide.replace(/:/g, '\\:')

      const result = await client.agent.action.transform({
        schemaId: '_.schemas.default',
        documentId: id,
        noWrite: true,
        instruction: `Review this text for The Metropolitan Museum of Art's inclusive language guidelines:

${cleanedStyleGuide}

Return the corrected text, maintaining the original meaning while using The Met's approved style and inclusive language standards.`,
        instructionParams: {
          field: {type: 'field', path: 'description'},
        },
        target: {path: 'description'},
      })

      // Apply changes
      const patches = [
        {
          set: {
            '_metaStyleGuideApplied.status': 'applied' as StyleGuideStatus,
            '_metaStyleGuideApplied.appliedAt': new Date().toISOString(),
            '_metaStyleGuideApplied.originalDescription': draftDoc.description,
            '_metaStyleGuideApplied.appliedVia': 'smart-publish-action',
          },
        },
      ]

      if (result && result.description !== draftDoc.description) {
        patches.push({
          set: {
            description: result.description,
            '_metaStyleGuideApplied.correctedDescription': result.description,
            '_metaStyleGuideApplied.changesMade': true,
          },
        })

        toast.push({
          status: 'success',
          title: 'Style guide applied',
          description: `Applied ${Math.abs(result.description.length - draftDoc.description.length)} character changes. Ready to publish!`,
        })
      } else {
        patches.push({
          set: {
            '_metaStyleGuideApplied.correctedDescription': draftDoc.description,
            '_metaStyleGuideApplied.changesMade': false,
          },
        })

        toast.push({
          status: 'success',
          title: 'Style guide check complete',
          description: 'No changes needed. Ready to publish!',
        })
      }

      patch.execute(patches)
      setIsProcessing(false)
      onComplete()
    } catch (error: any) {
      console.error('Style guide check failed:', error)
      toast.push({
        status: 'error',
        title: 'Style guide check failed',
        description: error.message || 'An error occurred during the style check',
      })
      setIsProcessing(false)
    }
  }

  // Configure button based on current status
  switch (effectiveStatus) {
    case 'pending':
      return {
        label: 'Apply Style Guide',
        icon: CheckmarkIcon,
        disabled: isProcessing,
        tone: 'primary' as const,
        onHandle: applyStyleGuideAction,
      }

    case 'applied':
      return {
        label: isProcessing ? 'Publishing...' : 'Publish',
        icon: PublishIcon,
        disabled: Boolean(publish.disabled) || isProcessing,
        tone: 'positive' as const,
        onHandle: () => {
          setIsProcessing(true)

          // Mark as published in metadata
          patch.execute([{set: {'_metaStyleGuideApplied.status': 'published' as StyleGuideStatus}}])

          // Actually publish the document
          publish.execute()
          onComplete()
        },
      }

    case 'published':
      // Return null to show default actions when published
      return null

    default:
      // Fallback to pending behavior
      return {
        label: 'Apply Style Guide',
        icon: CheckmarkIcon,
        disabled: isProcessing,
        tone: 'primary' as const,
        onHandle: applyStyleGuideAction,
      }
  }
}
