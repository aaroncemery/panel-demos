import {defineField, defineType} from 'sanity'
import {SparklesIcon} from '@sanity/icons'

export const mejuriGridInterrupter = defineType({
  name: 'mejuriGridInterrupter',
  title: 'Mejuri Grid Interrupter',
  type: 'document',
  icon: SparklesIcon,
  groups: [
    {
      name: 'campaign',
      title: 'Campaign Content',
      default: true,
    },
    {
      name: 'targeting',
      title: 'Audience & Placement',
    },
    {
      name: 'settings',
      title: 'Display Settings',
    },
  ],
  fields: [
    defineField({
      name: 'campaignName',
      title: 'Campaign Name',
      type: 'string',
      group: 'campaign',
      description: 'Internal name for this grid interrupter campaign',
      validation: (Rule) => Rule.required().error('Campaign name is required'),
    }),
    defineField({
      name: 'campaignStory',
      title: 'Campaign Story',
      type: 'array',
      group: 'campaign',
      description: 'Rich text content for the campaign story',
      of: [
        {
          type: 'block',
          styles: [
            {title: 'Normal', value: 'normal'},
            {title: 'H3', value: 'h3'},
            {title: 'H4', value: 'h4'},
          ],
          marks: {
            decorators: [
              {title: 'Strong', value: 'strong'},
              {title: 'Emphasis', value: 'em'},
            ],
          },
        },
      ],
      validation: (Rule) => Rule.required().error('Campaign story content is required'),
    }),
    defineField({
      name: 'targetAudience',
      title: 'Target Audience Tags',
      type: 'array',
      group: 'targeting',
      of: [{type: 'string'}],
      description: 'Audience segments and occasions this campaign targets',
      options: {
        list: [
          {title: 'Women', value: 'women'},
          {title: 'Men', value: 'men'},
          {title: 'Non-binary', value: 'non-binary'},
          {title: "Mother's Day", value: 'mothers-day'},
          {title: "Valentine's Day", value: 'valentines-day'},
          {title: 'Engagement', value: 'engagement'},
          {title: 'Wedding', value: 'wedding'},
          {title: 'Anniversary', value: 'anniversary'},
          {title: 'Birthday', value: 'birthday'},
          {title: 'Graduation', value: 'graduation'},
          {title: 'Minimalist', value: 'minimalist'},
          {title: 'Statement', value: 'statement'},
          {title: 'Everyday', value: 'everyday'},
          {title: 'Special Occasion', value: 'special-occasion'},
        ],
      },
    }),
    defineField({
      name: 'suggestedPlacements',
      title: 'Suggested Product Listing Pages',
      type: 'array',
      group: 'targeting',
      of: [
        {
          type: 'object',
          fields: [
            {
              name: 'page',
              title: 'Collection Page',
              type: 'string',
              options: {
                list: [
                  {title: 'All Jewelry', value: '/all'},
                  {title: "Women's All", value: '/womens/all'},
                  {title: "Men's All", value: '/mens/all'},
                  {title: 'Rings', value: '/rings'},
                  {title: 'Necklaces', value: '/necklaces'},
                  {title: 'Earrings', value: '/earrings'},
                  {title: 'Bracelets', value: '/bracelets'},
                  {title: 'Wedding', value: '/wedding'},
                  {title: 'Engagement', value: '/engagement'},
                  {title: 'Gold', value: '/gold'},
                  {title: 'Silver', value: '/silver'},
                  {title: 'Diamonds', value: '/diamonds'},
                  {title: 'Pearls', value: '/pearls'},
                ],
              },
            },
            {
              name: 'reasoning',
              title: 'Placement Reasoning',
              type: 'string',
            },
            {
              name: 'priority',
              title: 'Priority',
              type: 'string',
              options: {
                list: [
                  {title: 'High', value: 'high'},
                  {title: 'Medium', value: 'medium'},
                  {title: 'Low', value: 'low'},
                ],
                layout: 'radio',
              },
            },
          ],
          preview: {
            select: {
              page: 'page',
              reasoning: 'reasoning',
              priority: 'priority',
            },
            prepare({page, reasoning, priority}) {
              return {
                title: page,
                subtitle: `${priority?.toUpperCase()} - ${reasoning}`,
              }
            },
          },
        },
      ],
      description: 'AI-suggested collection pages where this campaign should appear',
    }),
    defineField({
      name: 'productTags',
      title: 'Product Type Tags',
      type: 'array',
      group: 'targeting',
      of: [{type: 'string'}],
      description: 'Jewelry types mentioned in the campaign for product matching',
      options: {
        list: [
          {title: 'Rings', value: 'rings'},
          {title: 'Necklaces', value: 'necklaces'},
          {title: 'Earrings', value: 'earrings'},
          {title: 'Bracelets', value: 'bracelets'},
          {title: 'Anklets', value: 'anklets'},
          {title: 'Chains', value: 'chains'},
          {title: 'Hoops', value: 'hoops'},
          {title: 'Studs', value: 'studs'},
          {title: 'Huggie Earrings', value: 'huggie'},
          {title: 'Tennis', value: 'tennis'},
          {title: 'Signet', value: 'signet'},
          {title: 'Wedding Bands', value: 'wedding-bands'},
          {title: 'Engagement Rings', value: 'engagement-rings'},
        ],
      },
    }),
    defineField({
      name: 'active',
      title: 'Campaign Active',
      type: 'boolean',
      group: 'settings',
      description: 'Whether this grid interrupter is currently active',
      initialValue: true,
    }),
    defineField({
      name: 'priority',
      title: 'Display Priority',
      type: 'number',
      group: 'settings',
      description: 'Higher numbers display first (1-100)',
      validation: (Rule) => [
        Rule.required().error('Priority is required'),
        Rule.min(1).max(100).error('Priority must be between 1 and 100'),
      ],
      initialValue: 50,
    }),
    defineField({
      name: 'maxDisplays',
      title: 'Maximum Displays per User',
      type: 'number',
      group: 'settings',
      description: 'How many times a user should see this campaign (0 = unlimited)',
      initialValue: 3,
    }),
  ],
  preview: {
    select: {
      title: 'campaignName',
      targetAudience: 'targetAudience',
      active: 'active',
      priority: 'priority',
    },
    prepare({title, targetAudience, active, priority}) {
      const status = active ? 'Active' : 'Inactive'
      const audience = targetAudience?.slice(0, 2).join(', ') || 'No targeting'

      return {
        title: title || 'Untitled Campaign',
        subtitle: `${status} • Priority ${priority} • ${audience}`,
      }
    },
  },
})
