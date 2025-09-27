import { defineField, defineType } from "sanity";
import { DocumentIcon } from "@sanity/icons";

export const mejuriProductListingPage = defineType({
  name: "mejuriProductListingPage",
  title: "Mejuri Product Listing Page",
  type: "document",
  icon: DocumentIcon,
  fields: [
    defineField({
      name: "title",
      title: "Page Title",
      type: "string",
      description: "Display name for this collection page",
      validation: (Rule) => Rule.required().error("Page title is required"),
    }),
    defineField({
      name: "slug",
      title: "URL Path",
      type: "string",
      description: "URL path for this page (e.g., /womens/all, /rings, /necklaces)",
      validation: (Rule) => [
        Rule.required().error("URL path is required"),
        Rule.regex(/^\/[a-z0-9-\/]*$/).error("Must start with / and contain only lowercase letters, numbers, hyphens, and slashes"),
      ],
    }),
    defineField({
      name: "category",
      title: "Category Type",
      type: "string",
      options: {
        list: [
          { title: "Gender", value: "gender" },
          { title: "Product Type", value: "product-type" },
          { title: "Material", value: "material" },
          { title: "Occasion", value: "occasion" },
          { title: "Collection", value: "collection" },
          { title: "All Products", value: "all" },
        ],
        layout: "radio",
      },
      validation: (Rule) => Rule.required().error("Category type is required"),
    }),
    defineField({
      name: "tags",
      title: "Associated Tags",
      type: "array",
      of: [{ type: "string" }],
      description: "Tags that help AI understand when to suggest this page",
      options: {
        list: [
          // Gender tags
          { title: "Women", value: "women" },
          { title: "Men", value: "men" },
          { title: "Non-binary", value: "non-binary" },
          // Product type tags
          { title: "Rings", value: "rings" },
          { title: "Necklaces", value: "necklaces" },
          { title: "Earrings", value: "earrings" },
          { title: "Bracelets", value: "bracelets" },
          { title: "Anklets", value: "anklets" },
          // Material tags
          { title: "Gold", value: "gold" },
          { title: "Silver", value: "silver" },
          { title: "Diamonds", value: "diamonds" },
          { title: "Pearls", value: "pearls" },
          // Occasion tags
          { title: "Wedding", value: "wedding" },
          { title: "Engagement", value: "engagement" },
          { title: "Mother's Day", value: "mothers-day" },
          { title: "Valentine's Day", value: "valentines-day" },
          { title: "Anniversary", value: "anniversary" },
          { title: "Birthday", value: "birthday" },
          // Style tags
          { title: "Minimalist", value: "minimalist" },
          { title: "Statement", value: "statement" },
          { title: "Everyday", value: "everyday" },
          { title: "Special Occasion", value: "special-occasion" },
        ],
      },
    }),
    defineField({
      name: "priority",
      title: "Default Priority",
      type: "string",
      description: "Default priority level for suggestions",
      options: {
        list: [
          { title: "High", value: "high" },
          { title: "Medium", value: "medium" },
          { title: "Low", value: "low" },
        ],
        layout: "radio",
      },
      initialValue: "medium",
    }),
    defineField({
      name: "description",
      title: "Page Description",
      type: "text",
      rows: 3,
      description: "Brief description of what products are on this page",
    }),
    defineField({
      name: "active",
      title: "Active Page",
      type: "boolean",
      description: "Whether this page is currently active and should be suggested",
      initialValue: true,
    }),
  ],
  preview: {
    select: {
      title: "title",
      slug: "slug",
      category: "category",
      active: "active",
    },
    prepare({ title, slug, category, active }) {
      const status = active ? "Active" : "Inactive";

      return {
        title: title || "Untitled Page",
        subtitle: `${slug} • ${category} • ${status}`,
      };
    },
  },
  orderings: [
    {
      title: "URL Path",
      name: "slugAsc",
      by: [{ field: "slug", direction: "asc" }],
    },
    {
      title: "Category",
      name: "categoryAsc",
      by: [{ field: "category", direction: "asc" }],
    },
  ],
});
