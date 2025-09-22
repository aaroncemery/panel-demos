import {defineConfig} from 'sanity'
import {structureTool} from 'sanity/structure'
import {visionTool} from '@sanity/vision'
import {assist, defineAssistFieldAction} from '@sanity/assist'
import {useMemo} from 'react'
import {useClient} from 'sanity'
import {schemaTypes} from './src/schemaTypes'

export default defineConfig({
  name: 'default',
  title: 'Panel Demos',

  projectId: 'rkxqwaf7',
  dataset: 'production',

  plugins: [
    structureTool(),
    visionTool(),
    assist({
      fieldActions: {
        title: 'Demo AI Actions',
        useFieldActions: (props) => {
          const {actionType, schemaId, documentIdForAction, path, getConditionalPaths} = props
          const client = useClient({apiVersion: '2024-01-01'})

          return useMemo(() => {
            if (actionType === 'field') {
              const actions = []

              // Met Exhibition Actions
              if (schemaId === 'metExhibition') {
                // Title field actions
                if (path.join('.') === 'title') {
                  actions.push(
                    defineAssistFieldAction({
                      title: 'Check Style Guide',
                      onAction: async () => {
                        await client.agent.action.transform({
                          schemaId,
                          documentId: documentIdForAction,
                          instruction: `Review this exhibition title against The Metropolitan Museum of Art style guide:

                          RULES:
                          - Use title case (capitalize first and last words, and all main words)
                          - Maximum 65 characters for SEO
                          - No ending punctuation (periods, exclamation marks)
                          - Use "The Met" not "Metropolitan Museum" in titles
                          - Avoid redundant words like "Exhibition" in the title
                          - Use em dashes (—) not hyphens for subtitle separation
                          - Avoid generic terms like "Works" or "Art"

                          EXAMPLES:
                          ✓ "Vermeer and the Dutch Golden Age"
                          ✓ "Ancient Egypt—Art and Architecture"
                          ✓ "The Met Cloisters—Medieval Treasures"
                          ✗ "vermeer and the dutch golden age"
                          ✗ "Ancient Egypt: Art and Architecture."
                          ✗ "The Metropolitan Museum Exhibition on Vermeer"
                          ✗ "Works by Picasso"

                          Return the corrected title if changes are needed, or keep the original if it follows the style guide.`,
                          instructionParams: {
                            field: {type: 'field', path},
                          },
                          target: path.length ? {path} : undefined,
                          conditionalPaths: {paths: getConditionalPaths()},
                        })
                      },
                    }),
                  )
                }

                // Description field actions
                if (path.join('.') === 'description') {
                  actions.push(
                    defineAssistFieldAction({
                      title: 'Check Inclusive Language',
                      onAction: async () => {
                        await client.agent.action.transform({
                          schemaId,
                          documentId: documentIdForAction,
                          instruction: `Review this text for The Metropolitan Museum of Art's inclusive language guidelines:

                          REPLACE PROBLEMATIC TERMS:
                          - "primitive" → "early" or specific culture name
                          - "exotic" → "distinctive" or specific geographic reference
                          - "tribal" → specific culture or "Indigenous"
                          - "Oriental" → "Asian" or specific country/region
                          - "Dark Ages" → "Early Medieval period"
                          - "discovery" → "encounter" when referring to colonization
                          - "New World" → "the Americas"
                          - Gendered assumptions about historical figures

                          PREFERRED LANGUAGE:
                          - Use specific culture names when known (e.g., "Akan" not "African")
                          - "artwork" instead of "artifact" for fine art
                          - "created by" instead of "made by" for anonymous works
                          - Include geographic and temporal context
                          - "present-day [country]" for historical works

                          Return the corrected text, maintaining the original meaning while using inclusive language.`,
                          instructionParams: {
                            field: {type: 'field', path},
                          },
                          target: path.length ? {path} : undefined,
                          conditionalPaths: {paths: getConditionalPaths()},
                        })
                      },
                    }),
                    defineAssistFieldAction({
                      title: 'Verify Art Terms',
                      onAction: async () => {
                        await client.agent.action.transform({
                          schemaId,
                          documentId: documentIdForAction,
                          instruction: `Verify art historical terminology and formatting for The Met's standards:

                          ART TERMS:
                          - Medium names: lowercase unless proper noun (oil on canvas, tempera on wood)
                          - Period names: capitalize (Renaissance, Baroque, Impressionist)
                          - Movement names: capitalize (Abstract Expressionism, Pop Art)
                          - Technique terms: lowercase (chiaroscuro, sfumato, impasto)

                          DATE FORMATTING:
                          - Centuries: "18th century" not "18th Century"
                          - Date ranges: "1850–1900" (en dash, not hyphen)
                          - Circa dates: "ca. 1650" not "c. 1650"
                          - BCE/CE preferred over BC/AD

                          GEOGRAPHIC TERMS:
                          - Use current country names with historical context
                          - "present-day Turkey" not just "Turkey" for ancient works
                          - Be specific: "northern Italy" rather than just "Italy"

                          Return the corrected text with proper art historical terminology and formatting.`,
                          instructionParams: {
                            field: {type: 'field', path},
                          },
                          target: path.length ? {path} : undefined,
                          conditionalPaths: {paths: getConditionalPaths()},
                        })
                      },
                    }),
                  )
                }

                // Alt text field actions
                if (path.join('.') === 'altText') {
                  actions.push(
                    defineAssistFieldAction({
                      title: 'Suggest Alt Text',
                      onAction: async () => {
                        await client.agent.action.transform({
                          schemaId,
                          documentId: documentIdForAction,
                          instruction: `Generate accessibility-focused alt text for The Metropolitan Museum of Art:

                          CRITICAL GUIDELINES:
                          - Maximum 125 characters
                          - Be objective and descriptive, not interpretive
                          - NEVER assume gender, ethnicity, or identity - use "figure" or "person"
                          - Focus on visual elements: colors, composition, medium, style
                          - Include artwork title and artist if applicable
                          - Avoid subjective terms like "beautiful," "stunning," "masterpiece"
                          - Describe what you see, not what you interpret

                          FORMAT: "Medium and composition description, Title by Artist if applicable"

                          EXAMPLES:
                          ✓ "Oil painting showing three figures in blue robes around a table, The Supper at Emmaus by Caravaggio"
                          ✓ "Bronze sculpture of a seated figure with raised arms, modern gallery installation"
                          ✓ "Gallery view with ancient Egyptian sarcophagi and wall reliefs in limestone"
                          ✗ "Beautiful painting of three men eating dinner"
                          ✗ "Asian woman in traditional dress"
                          ✗ "Masterpiece showing divine figures"

                          Generate factual, accessible alt text that follows museum standards.`,
                          instructionParams: {
                            field: {type: 'field', path},
                          },
                          target: path.length ? {path} : undefined,
                          conditionalPaths: {paths: getConditionalPaths()},
                        })
                      },
                    }),
                  )
                }
              }

              // Mejuri Grid Interrupter Actions
              if (schemaId === 'mejuriGridInterrupter') {
                // Target audience field actions
                if (path.join('.') === 'targetAudience') {
                  actions.push(
                    defineAssistFieldAction({
                      title: 'Suggest Target Audience',
                      onAction: async () => {
                        await client.agent.action.transform({
                          schemaId,
                          documentId: documentIdForAction,
                          instruction: `Analyze the campaign story content to suggest relevant target audience tags for Mejuri:

                          ANALYZE FOR:
                          - Gender mentions or implications (women, men, non-binary, or universal)
                          - Occasions mentioned (Mother's Day, Valentine's, engagement, wedding, anniversary, birthday, graduation)
                          - Style preferences (minimalist, statement, everyday, special occasion)
                          - Relationship context (partners, mothers, self-gifting)
                          - Product usage context (work, date night, daily wear)

                          MEJURI BRAND CONTEXT:
                          - Primarily women-focused brand but growing men's collection
                          - Emphasis on everyday luxury and self-expression
                          - Strong focus on gifting and meaningful moments
                          - Minimalist aesthetic with some statement pieces

                          TAGGING LOGIC:
                          - Mother's Day campaigns → exclude "men" unless explicitly inclusive
                          - Valentine's Day → can include both genders if romantic
                          - Engagement/Wedding → always relevant regardless of gender
                          - Workplace mentions → "everyday" style
                          - Special events → "special-occasion" style

                          Available tags: women, men, non-binary, mothers-day, valentines-day, engagement, wedding, anniversary, birthday, graduation, minimalist, statement, everyday, special-occasion

                          Return an array of relevant tags based on the campaign story analysis.`,
                          instructionParams: {
                            field: {type: 'field', path},
                          },
                          target: path.length ? {path} : undefined,
                          conditionalPaths: {paths: getConditionalPaths()},
                        })
                      },
                    }),
                  )
                }

                // Suggested placements field actions
                if (path.join('.') === 'suggestedPlacements') {
                  actions.push(
                    defineAssistFieldAction({
                      title: 'Suggest PLPs',
                      onAction: async () => {
                        await client.agent.action.transform({
                          schemaId,
                          documentId: documentIdForAction,
                          instruction: `Analyze the campaign content and target audience to suggest Product Listing Page placements for Mejuri:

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

                          Available pages: /all, /womens/all, /mens/all, /rings, /necklaces, /earrings, /bracelets, /wedding, /engagement, /gold, /silver, /diamonds, /pearls

                          Return an array of objects with page, reasoning, and priority fields for suggested placements.`,
                          instructionParams: {
                            field: {type: 'field', path},
                          },
                          target: path.length ? {path} : undefined,
                          conditionalPaths: {paths: getConditionalPaths()},
                        })
                      },
                    }),
                  )
                }

                // Product tags field actions
                if (path.join('.') === 'productTags') {
                  actions.push(
                    defineAssistFieldAction({
                      title: 'Extract Product Types',
                      onAction: async () => {
                        await client.agent.action.transform({
                          schemaId,
                          documentId: documentIdForAction,
                          instruction: `Identify jewelry types mentioned in the campaign story content for Mejuri product matching:

                          LOOK FOR:
                          - Direct mentions: "rings," "necklaces," "earrings," "bracelets"
                          - Indirect references: "around your neck" (necklaces), "on your finger" (rings)
                          - Specific styles: "hoops," "studs," "chains," "tennis bracelets"
                          - Occasion-specific: "engagement" (engagement-rings), "wedding" (wedding-bands)
                          - Style descriptors: "huggie earrings," "signet rings"

                          MEJURI PRODUCT CONTEXT:
                          - Specialize in everyday luxury jewelry
                          - Strong ring and necklace collections
                          - Popular huggie earrings and chain collections
                          - Wedding and engagement collections
                          - Tennis jewelry line

                          INFERENCE RULES:
                          - Engagement content → "engagement-rings"
                          - Wedding content → "wedding-bands"
                          - Ear-related mentions → "earrings" (be specific if hoops/studs/huggie mentioned)
                          - Wrist mentions → "bracelets"
                          - Ankle mentions → "anklets"
                          - Chain mentions → could be "necklaces" or "chains" depending on context

                          Available tags: rings, necklaces, earrings, bracelets, anklets, chains, hoops, studs, huggie, tennis, signet, wedding-bands, engagement-rings

                          Return an array of relevant product type tags based on the campaign story analysis.`,
                          instructionParams: {
                            field: {type: 'field', path},
                          },
                          target: path.length ? {path} : undefined,
                          conditionalPaths: {paths: getConditionalPaths()},
                        })
                      },
                    }),
                  )
                }
              }

              return actions
            }
            return []
          }, [actionType, schemaId, documentIdForAction, path, getConditionalPaths, client])
        },
      },
    }),
  ],

  schema: {
    types: schemaTypes,
  },
})
