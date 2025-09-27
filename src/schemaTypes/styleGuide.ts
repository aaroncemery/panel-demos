import {defineType, defineField} from 'sanity'

export default defineType({
  name: 'styleGuide',
  title: 'Style Guide',
  type: 'document',
  fields: [
    defineField({
      name: 'title',
      title: 'Guide Title',
      type: 'string',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'key',
      title: 'Guide Key',
      type: 'string',
      description:
        'Unique identifier for this style guide (e.g., "inclusive-language", "editorial")',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'content',
      title: 'Style Guide Content',
      type: 'text',
      description:
        'Complete style guide content including inclusive language guidelines, voice principles, and style rules',
    }),
  ],
})
