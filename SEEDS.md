# Seed-Based Generation System

## Overview

The attractor visualizer now includes a **seed-based generation system** that creates attractor parameters from meaningful real-life data. This allows you to generate unique, deterministic visualizations based on important dates, numbers, and personal information.

## How It Works

### 1. **Seeds (Data Sources)**

Seeds are meaningful pieces of data stored in `/public/seeds.json`:

```json
{
  "seeds": [
    {
      "id": "lu_birth_date",
      "label": "Nacimiento Lu",
      "value": "19940614",
      "type": "date"
    },
    {
      "id": "cali_zip",
      "label": "Código postal Cali",
      "value": "76001",
      "type": "number"
    }
  ]
}
```

Each seed has:

- **id**: Unique identifier
- **label**: Human-readable description
- **value**: The actual data (dates, numbers, codes)
- **type**: Category (date, time, number, text)

### 2. **Hash-Based Generation**

The system uses **SHA-256 cryptographic hashing** to convert seed combinations into attractor parameters:

1. Seeds are randomly selected (2-5 seeds per combination)
2. Seeds are shuffled to create different orders
3. A hash is generated from the seed string: `"id1:value1|id2:value2|..."`
4. The hash is split into 4 parts and normalized to generate a, b, c, d parameters (-2 to 2)

**Benefits:**

- ✅ **Deterministic**: Same seeds + same order = same parameters (always reproducible)
- ✅ **Unique**: Different seed combinations produce vastly different attractors
- ✅ **Wide variety**: Hash ensures good distribution across parameter space

### 3. **Randomization Strategy**

Randomness is applied to the **combination method**, not the data itself:

- **Seed Selection**: Random number of seeds (2-5) picked from the pool
- **Seed Order**: Seeds are shuffled, creating different hash inputs
- **Result**: Each generation creates new combinations while preserving determinism

Example:

```
Seeds: [A, B, C]
Combo 1: [B, A] → Hash → params {a, b, c, d}
Combo 2: [C, A, B] → Different Hash → Different params
Combo 3: [A, C] → Different Hash → Different params
```

## Usage

### Generate New Combinations

1. Set **Grid Size** (number of images to generate, 1-12)
2. Configure **Points**, **Ratio**, and **Alpha** (applied to all)
3. Click **"🎲 Generate from Seeds"**
4. Each grid item shows:
   - Generated parameters (a, b, c, d)
   - Seeds used in the combination
   - Favorite button (☆/★)

### Save Favorites

When you find an attractor you like:

1. Click **"☆ Favorite"** on the grid item
2. The combination is saved to localStorage
3. Button changes to **"★ Favorite"**

### Load Favorites

1. Click **"⭐ Load Favorites"** to display all saved combinations
2. Each favorite is **perfectly recreated** using its saved seed order
3. Favorites persist across browser sessions

### Export Favorites

1. Click **"💾 Export Favorites"** to download a JSON file
2. File contains all combination metadata:
   - Seeds used
   - Seed order
   - Parameters generated
   - Timestamp
3. Can be shared or backed up

## Editing Seeds

To use your own meaningful data:

1. Edit `/public/seeds.json`
2. Add/remove/modify seeds with your personal information
3. Refresh the page
4. Generate new combinations

**Example seeds to add:**

- Birth dates (format: YYYYMMDD)
- Birth times (format: HHMM)
- Postal codes
- Street numbers
- Lucky numbers
- Anniversary dates
- Coordinates
- Phone numbers (last 4 digits)

## Technical Details

### Generation Algorithm

```typescript
// 1. Create seed string
seedString = "id1:value1|id2:value2|id3:value3";

// 2. Generate SHA-256 hash
hash = SHA256(seedString); // 64 hex characters

// 3. Split into 4 parameters
a = normalize(hash[0 - 8]); // -2 to 2
b = normalize(hash[8 - 16]); // -2 to 2
c = normalize(hash[16 - 24]); // -2 to 2
d = normalize(hash[24 - 32]); // -2 to 2
```

### Reproducibility

Each combination stores:

```typescript
{
  id: "unique-id",
  timestamp: 1234567890,
  strategy: "hash",
  seedsUsed: ["lu_birth_date", "cali_zip"],
  seedOrder: [0, 2], // Index in original seeds array
  params: { a: 1.234, b: -0.567, c: 0.890, d: -1.234 }
}
```

To recreate:

1. Load original seeds
2. Select seeds by index from `seedOrder`
3. Generate hash in same order
4. Results in identical parameters

## Tips

1. **Use meaningful numbers**: Dates and events that matter to you
2. **Mix types**: Combine dates, times, and numbers for variety
3. **Save early**: Click favorite when you see something you like
4. **Experiment**: Change grid size to see more/fewer variations
5. **Export regularly**: Back up your favorites JSON file

## Examples

### Personal Data Seeds

```json
{
  "seeds": [
    { "id": "birth", "label": "My Birth", "value": "19900315", "type": "date" },
    {
      "id": "partner_birth",
      "label": "Partner Birth",
      "value": "19940614",
      "type": "date"
    },
    { "id": "met", "label": "First Met", "value": "20171210", "type": "date" },
    {
      "id": "home_zip",
      "label": "Home Zip",
      "value": "76001",
      "type": "number"
    },
    { "id": "lucky", "label": "Lucky Number", "value": "7", "type": "number" }
  ]
}
```

### Resulting Combinations

- Birth + Partner Birth + Lucky → Unique attractor
- Met + Home Zip → Different attractor
- All seeds shuffled → Another variation

Each combination is **reproducible** and **meaningful** because it's built from your personal data.
