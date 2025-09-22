import {defineField, defineType} from 'sanity'
import {CalendarIcon} from '@sanity/icons'

export const metExhibition = defineType({
  name: 'metExhibition',
  title: 'Met Exhibition',
  type: 'document',
  icon: CalendarIcon,
  groups: [
    {
      name: 'content',
      title: 'Exhibition Content',
      default: true,
    },
    {
      name: 'details',
      title: 'Exhibition Details',
    },
    {
      name: 'media',
      title: 'Media & Assets',
    },
  ],
  fields: [
    defineField({
      name: 'title',
      title: 'Exhibition Title',
      type: 'string',
      group: 'content',
      description: 'Main exhibition title - will be checked against Met style guide',
      validation: (Rule) => [
        Rule.required().error('Exhibition title is required'),
        Rule.max(65).warning('Titles should be under 65 characters for SEO'),
      ],
    }),
    defineField({
      name: 'description',
      title: 'Exhibition Description',
      type: 'text',
      group: 'content',
      rows: 4,
      description: 'Detailed description for exhibition marketing and SEO',
      validation: (Rule) => [
        Rule.required().error('Description is required for marketing materials'),
        Rule.min(100).warning('Consider expanding description for better SEO'),
        Rule.max(300).warning('Keep under 300 characters for meta descriptions'),
      ],
    }),
    defineField({
      name: 'featuredImage',
      title: 'Featured Exhibition Image',
      type: 'image',
      group: 'media',
      options: {
        hotspot: true,
      },
      validation: (Rule) => Rule.required().error('Featured image is required'),
    }),
    defineField({
      name: 'altText',
      title: 'Featured Image Alt Text',
      type: 'string',
      group: 'media',
      description: 'Accessibility description for the main exhibition image',
      validation: (Rule) => [
        Rule.required().error('Alt text is required for accessibility'),
        Rule.max(125).warning('Alt text should be under 125 characters'),
      ],
    }),
    defineField({
      name: 'startDate',
      title: 'Opening Date',
      type: 'date',
      group: 'details',
      validation: (Rule) => Rule.required().error('Opening date is required'),
    }),
    defineField({
      name: 'endDate',
      title: 'Closing Date',
      type: 'date',
      group: 'details',
      validation: (Rule) => Rule.required().error('Closing date is required'),
    }),
    defineField({
      name: 'curator',
      title: 'Lead Curator',
      type: 'string',
      group: 'details',
      description: 'Primary curator responsible for the exhibition',
    }),
    defineField({
      name: 'galleries',
      title: 'Gallery Locations',
      type: 'array',
      group: 'details',
      of: [{type: 'string'}],
      description: 'Met gallery numbers or names where exhibition is displayed',
    }),
    defineField({
      name: 'ticketPrice',
      title: 'Ticket Price',
      type: 'number',
      group: 'details',
      description: 'General admission price (use 0 for free exhibitions)',
    }),
  ],
  preview: {
    select: {
      title: 'title',
      startDate: 'startDate',
      endDate: 'endDate',
      curator: 'curator',
      media: 'featuredImage',
    },
    prepare({title, startDate, endDate, curator, media}) {
      const dates =
        startDate && endDate
          ? `${new Date(startDate).toLocaleDateString()} - ${new Date(endDate).toLocaleDateString()}`
          : 'Dates TBD'

      return {
        title: title || 'Untitled Exhibition',
        subtitle: `${dates} • Curated by ${curator || 'TBD'}`,
        media,
      }
    },
  },
})
