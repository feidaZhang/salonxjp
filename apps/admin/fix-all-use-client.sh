#!/bin/bash

# Fix all 'use client'' double quotes in TypeScript/TSX files
echo "🔧 Fixing all 'use client' double quotes..."

# Counter for tracking
count=0

# Find and fix all files with the issue
find src -type f \( -name "*.tsx" -o -name "*.ts" \) -exec grep -l "'use client''" {} \; | while read file; do
  # Use sed to replace 'use client'' with 'use client'
  sed -i '' "s/'use client''/'use client'/g" "$file"
  echo "✅ Fixed: $file"
  ((count++))
done

echo ""
echo "✨ Fix complete!"
echo "📊 Total files fixed: $(find src -type f \( -name "*.tsx" -o -name "*.ts" \) -exec grep -l "'use client''" {} \; | wc -l)"