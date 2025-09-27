# AI Assist Setup Instructions

## Demo Setup Requirements

For the Sanity AI Assist demos to work properly, you need:

### 1. Plan Requirements
- **Sanity Growth plan or higher** (AI Assist is not available on free/starter plans)
- Check your plan at: https://sanity.io/manage/project/rkxqwaf7

### 2. Enable AI Assist in Studio
1. Start the studio: `npm run dev`
2. Open a document (Met Exhibition or Mejuri Grid Interrupter)
3. Look for the **sparkle icon (✨)** in the document header
4. Click "Enable Sanity AI Assist" 
5. This will create an API token and enable the feature

### 3. Activate the Plugin
Once AI Assist is enabled in the UI:

1. Uncomment the assist plugin in `sanity.config.ts`:
```typescript
import {assist} from '@sanity/assist'

// In plugins array:
assist(),
```

2. Restart the studio: `npm run dev`

### 4. Demo Flow Without AI Assist

If AI Assist isn't available yet, you can still demonstrate the concepts:

#### Met Exhibition Demo
- Show the schema with validation rules
- Manually demonstrate style guide corrections:
  - "vermeer and the dutch golden age" → "Vermeer and the Dutch Golden Age"
  - "Ancient Egypt: Art and Architecture." → "Ancient Egypt—Art and Architecture"
  - Show inclusive language improvements

#### Mejuri Grid Interrupter Demo  
- Show the campaign story field
- Manually demonstrate audience analysis:
  - Mother's Day content → exclude men's collections
  - Valentine's content → include both genders
  - Engagement content → always include wedding/engagement pages

### 5. Schema Features Available Now

Both schemas include:
- ✅ Proper field validation
- ✅ Organized field groups  
- ✅ Rich preview configurations
- ✅ Sample content for import
- ✅ Detailed field descriptions explaining AI logic

### 6. Import Sample Content

```bash
npx sanity dataset import met-sample-content.ndjson
npx sanity dataset import mejuri-sample-content.ndjson
```

The sample content includes examples with style guide violations and problematic language that would trigger AI suggestions once enabled.

### 7. Alternative Demo Approach

Use the **Vision Tool** (already enabled) to demonstrate GROQ queries that could power similar automation:

```groq
// Find exhibitions with style guide issues
*[_type == "metExhibition" && title match "exhibition*"]

// Find campaigns targeting specific audiences  
*[_type == "mejuriGridInterrupter" && "mothers-day" in targetAudience]
```

This shows the data structure and automation potential even without AI Assist active.