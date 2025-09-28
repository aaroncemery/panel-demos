import {defineBlueprint} from '@sanity/blueprints'

export default defineBlueprint({
  resources: [
    // Function disabled - using document action approach instead
    // The function runs AFTER publish, which modifies live content
    // Document action approach gives better control over when corrections are applied
  ],
})
