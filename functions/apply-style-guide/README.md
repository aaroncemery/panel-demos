# Apply Met Style Guide Function

This Sanity Function automatically applies The Met's style guide corrections to exhibition descriptions and adds the changes to a content release for review.

## How it works

1. **Trigger**: Fires when a `metExhibition` document is updated
2. **Detection**: Checks if the `description` field has changed
3. **AI Analysis**: Uses the Met Style Guide document to check for style issues
4. **Content Release**: Creates a version document in a release (doesn't publish immediately)
5. **Review**: Content team can review and approve changes before publishing

## Setup

1. Make sure you have a Style Guide document with `key: "met-style-guide"`
2. Set the `SANITY_RELEASE_ID` environment variable (optional, defaults to "style-guide-updates")
3. Deploy the function using `npx sanity functions deploy`

## Environment Variables

- `SANITY_RELEASE_ID`: The ID of the content release to add corrections to (optional)

## Features

- ✅ Automatic style guide checking
- ✅ Content release integration
- ✅ Change tracking with metadata
- ✅ Non-breaking error handling
- ✅ Detailed logging

## Metadata

The function adds tracking metadata to each corrected document:

```json
{
  "_metaStyleGuideApplied": {
    "appliedAt": "2024-01-01T12:00:00.000Z",
    "originalDescription": "Original text...",
    "correctedDescription": "Corrected text...",
    "functionVersion": "1.0.0"
  }
}
```