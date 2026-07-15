import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import ShopNav from "@/components/shop/ShopNav";
import ReadingProgress from "@/components/blog/ReadingProgress";
import TableOfContents from "@/components/blog/TableOfContents";

type BlogPost = {
  slug: string;
  title: string;
  excerpt: string;
  image: string;
  category: string;
  readTime: string;
  date: string;
  content: string;
  metaDescription: string;
  keywords: string[];
};

const BLOG_POSTS: Record<string, BlogPost> = {
  "how-to-identify-real-alphonso-mango": {
    slug: "how-to-identify-real-alphonso-mango",
    title: "How to Identify Real Alphonso Mango: 7 Expert Tips",
    excerpt:
      "Learn the telltale signs that distinguish genuine Ratnagiri Alphonso from fake or artificially ripened mangoes.",
    image: "/img/unsplash/1553279768-865429fa0078.jpg",
    category: "Guide",
    readTime: "5 min read",
    date: "April 15, 2026",
    metaDescription:
      "Learn 7 expert tips to identify genuine Ratnagiri Alphonso mangoes from fake ones. Discover the signs of real Hapus mango vs artificially ripened fruit.",
    keywords: [
      "real alphonso mango",
      "how to identify alphonso",
      "genuine hapus mango",
      "ratnagiri alphonso tips",
      "fake mango identification",
    ],
    content: `
## Why Identifying Real Alphonso Matters

Every mango season, the Indian market is flooded with mangoes falsely labeled as "Alphonso" or "Hapus." Some estimates suggest that up to 70% of mangoes sold as Alphonso in major cities are either different varieties or artificially ripened Alphonso that has lost its signature qualities.

At Aamrit, we've been growing Alphonso on our family farms in Ratnagiri and Raigad since 1985 — generations of knowledge in every harvest. Here's what our mango farmers have taught us about identifying the real thing.

## 1. The Aroma Test (Most Reliable)

**Real Alphonso:** Has a strong, intoxicating floral-fruity aroma that you can smell from several feet away. The fragrance is sweet, complex, and distinctly tropical.

**Fake/Carbide-ripened:** Little to no aroma, or a faint chemical smell. Artificially ripened mangoes never develop the aromatic compounds that form during natural ripening.

*Pro tip: Ask the seller if you can smell the mango before buying. Real Alphonso doesn't need you to put it to your nose — the aroma reaches you.*

## 2. The Skin Color Pattern

**Real Alphonso:** Uneven ripening with patches of green, yellow, and orange. The shoulder (top) ripens first, creating a gradient. Natural sunspots and small brown freckles are common.

**Fake/Carbide-ripened:** Uniform bright yellow all over. Too perfect, too consistent. Carbide ripens the entire surface at once, eliminating the natural gradient.

## 3. The Shape and Size

**Real Alphonso:** Oval to oblong shape, slightly flat on the sides. Typically 150-300 grams depending on the grade (A1, A2, A3). Has a distinctive "beak" at the bottom.

**Fake varieties often sold as Alphonso:**
- Badami (more round, larger)
- Kesar (more yellow, different texture)
- Totapuri (more elongated, pointed)

## 4. The Texture Test

**Real Alphonso:** The skin is thin and delicate. When you press gently, it should give slightly if ripe but spring back. The flesh inside is completely fiber-free and buttery smooth.

**Fake/Carbide-ripened:** Often the skin remains firm even when the inside appears ripe. The flesh may have fibers or a grainy texture.

## 5. The Taste Profile

**Real Alphonso:** Complex sweetness with honey and citrus notes. No tartness or sourness. The aftertaste is clean and sweet, lingering pleasantly.

**Fake/Carbide-ripened:** One-dimensional sweetness or slight bitterness. May have a metallic aftertaste (a sign of carbide). The flavor doesn't linger.

## 6. Check the Source

**Genuine Alphonso only comes from:**
- Ratnagiri district
- Sindhudurg district  
- Raigad district
- Parts of Konkan region

If a seller can't tell you which specific region (or better, which village) the mangoes are from, be suspicious. At Aamrit, every box can be traced to the exact plot in our Ratnagiri or Raigad farms.

## 7. The Price Reality Check

**Real Alphonso (2026 prices):**
- Grade A1 (Premium): ₹1,200-1,800 per dozen
- Grade A2 (Classic): ₹800-1,200 per dozen
- Grade A3 (Budget): ₹500-800 per dozen

If someone is selling "Alphonso" for ₹300-400 per dozen, it's almost certainly not genuine Ratnagiri Alphonso. The cost of cultivation, natural ripening, and proper handling simply doesn't allow for such low prices.

## The GI Tag: Your Ultimate Guarantee

Alphonso mango has a **Geographical Indication (GI) tag** from the Government of India, meaning only mangoes grown in specific regions of Maharashtra can legally be called Alphonso. Look for:

- GI certification on the packaging
- Farm details and traceability information
- Direct farm-to-consumer brands like Aamrit

## Summary: Quick Checklist

✅ Strong floral aroma (smell from distance)
✅ Uneven color with natural gradient
✅ Oval shape with distinctive beak
✅ Fiber-free, buttery flesh
✅ Complex, lingering sweetness
✅ Traceable to Ratnagiri/Raigad/Sindhudurg
✅ Price matches market reality

When you find a mango that passes all these tests, you've found the real King of Mangoes. And trust us — once you've tasted genuine, naturally-ripened Alphonso, you'll never settle for anything less.

---

*Want guaranteed authentic Alphonso delivered to your door? [Shop our farm-fresh mangoes](/shop) — every fruit traceable to our 22,000+ trees across Ratnagiri and Raigad.*
    `,
  },
  "carbide-vs-natural-ripening": {
    slug: "carbide-vs-natural-ripening",
    title: "Carbide vs Natural Ripening: Why It Matters for Your Health",
    excerpt:
      "Discover the dangers of calcium carbide ripening and why our 5-7 day straw-cradle method produces healthier, tastier mangoes.",
    image: "/img/unsplash/1519096845289-95806ee03a1a.jpg",
    category: "Health",
    readTime: "7 min read",
    date: "April 10, 2026",
    metaDescription:
      "Learn about the health dangers of calcium carbide mango ripening vs traditional straw-cradle method. Why naturally ripened Alphonso is safer and tastier.",
    keywords: [
      "carbide ripening mango",
      "natural mango ripening",
      "calcium carbide dangers",
      "straw ripening method",
      "healthy mango",
    ],
    content: `
## The Hidden Danger in Your Mango Basket

Every summer, millions of Indians unknowingly consume mangoes ripened with **calcium carbide** — a chemical that's technically banned in India under the Food Safety and Standards Act, yet remains widely used because it ripens fruit overnight, saving traders time and money.

At Aamrit, we've never used carbide. Not once in our 18 years of farming. Here's why this matters for your health, and what we do instead.

## What is Calcium Carbide?

Calcium carbide (CaC₂) is an industrial chemical primarily used for welding. When it comes in contact with moisture, it releases **acetylene gas**, which artificially triggers the ripening process in fruits.

**The problem:** Acetylene gas is not the same as ethylene — the natural ripening hormone that fruits produce. And carbide often contains traces of **arsenic** and **phosphorus hydride**, both of which are toxic to humans.

## Health Risks of Carbide-Ripened Mangoes

### Immediate Effects
- Headaches and dizziness
- Nausea and vomiting
- Burning sensation in chest and abdomen
- Tingling in hands and feet

### Long-term Exposure
- Neurological damage
- Memory impairment
- Liver and kidney damage
- Potential carcinogenic effects (arsenic exposure)

A 2019 study published in the Journal of Food Science and Technology found detectable levels of arsenic in 34% of carbide-ripened mangoes tested across Indian markets.

## How to Spot Carbide-Ripened Mangoes

| Sign | Carbide-Ripened | Naturally Ripened |
|------|-----------------|-------------------|
| Color | Uniform yellow | Patchy, gradient |
| Aroma | None or chemical | Strong, floral |
| Skin | Firm, waxy | Soft, natural |
| Taste | Flat, sometimes bitter | Complex, honey-sweet |
| Shelf life | Rots quickly | Lasts 4-5 days |

## The Aamrit Way: Traditional Straw-Cradle Ripening

Our ripening method hasn't changed in 100 years. Here's exactly what we do:

### Step 1: Harvest at Peak Maturity
We pick mangoes when they're "mature green" — physiologically ready to ripen but still firm. This happens 100-110 days after flowering, usually in late April.

### Step 2: The Straw Cradle
Each mango is placed in a wooden crate lined with rice straw. The straw:
- Cushions the fruit (no bruising)
- Absorbs excess moisture
- Creates a microclimate for even ripening
- Allows natural ethylene gas to circulate

### Step 3: 5-7 Days of Patience
The mangoes sit in a cool, well-ventilated room (not refrigerated) for 5-7 days. Our farm team inspects them daily, removing any that show signs of damage.

### Step 4: The Aroma Test
We know a mango is ready when you can smell it from across the room. That intoxicating floral fragrance? It only develops during natural ripening.

## Why Natural Ripening Tastes Better

During natural ripening, the mango undergoes a complex biochemical transformation:

1. **Starch converts to sugar** — creating sweetness
2. **Acids break down** — removing tartness
3. **Aromatic compounds form** — creating the signature fragrance
4. **Pectin softens** — creating buttery texture
5. **Carotenoids develop** — creating the golden color

Carbide ripening forces the color change and softening but **skips the flavor development**. That's why artificially ripened mangoes look ripe but taste disappointing.

## The Economics of Doing It Right

Natural ripening costs us 30% more than carbide would:
- We need more storage space
- We hold inventory for 5-7 days instead of overnight
- We lose some fruit to natural spoilage
- We can't buy unripe fruit cheaply from auctions

But here's the thing: **we're not in the business of selling yellow fruit. We're in the business of selling the Alphonso experience** — and that experience only comes from mangoes ripened the way nature intended.

## How to Ensure You're Getting Naturally Ripened Mangoes

1. **Buy from traceable sources** — If they can't tell you which farm, be suspicious
2. **Use the aroma test** — Real ripe Alphonso smells incredible
3. **Check the color** — Natural ripening creates uneven coloring
4. **Ask about the process** — Legitimate sellers are proud of their methods
5. **Pay fair prices** — Quality natural ripening can't be done cheaply

## Our Promise

Every mango from Aamrit is:
- ✅ Ripened naturally in straw-lined crates
- ✅ Never touched by carbide, ethylene gas, or any chemical
- ✅ Traceable to our farms in Ratnagiri and Raigad
- ✅ Inspected daily by our farm team
- ✅ Dispatched within 24 hours of reaching optimal ripeness

The 5-7 day wait is worth it. Your health is worth it. And trust us — the taste difference is worth it.

---

*Experience the difference of naturally ripened Alphonso. [Order from our farm](/shop) and taste what mangoes are supposed to taste like.*
    `,
  },
  "alphonso-mango-health-benefits": {
    slug: "alphonso-mango-health-benefits",
    title: "10 Surprising Health Benefits of Alphonso Mangoes",
    excerpt:
      "From boosting immunity to improving digestion, discover why the 'King of Mangoes' is also a superfood.",
    image: "/img/unsplash/1591073113125-e46713c829ed.jpg",
    category: "Health",
    readTime: "6 min read",
    date: "April 5, 2026",
    metaDescription:
      "Discover 10 health benefits of Alphonso mangoes including immunity boost, better digestion, and skin health. Learn why Hapus mango is a superfood.",
    keywords: [
      "alphonso mango benefits",
      "hapus mango nutrition",
      "mango health benefits",
      "mango vitamins",
      "mango superfood",
    ],
    content: `
## The King of Mangoes is Also a Superfood

Alphonso mango isn't just the world's most delicious mango — it's also packed with nutrients that make it a genuine superfood. Here are 10 science-backed health benefits of eating naturally ripened Alphonso.

## 1. Immunity Powerhouse

One medium Alphonso mango provides:
- **67% of daily Vitamin C** — Essential for immune function
- **10% of daily Vitamin A** — Supports immune cell production
- High in beta-carotene — A powerful antioxidant

During mango season, regular consumption can significantly boost your body's defense against infections.

## 2. Digestive Health Champion

Alphonso mangoes contain:
- **Digestive enzymes (amylases)** — Break down complex carbs
- **Dietary fiber** — Promotes regular bowel movements
- **Water content (83%)** — Keeps you hydrated

The fiber in mangoes also acts as a prebiotic, feeding the good bacteria in your gut.

## 3. Eye Health Protection

The vibrant orange color of Alphonso comes from:
- **Beta-carotene** — Converts to Vitamin A for vision
- **Lutein and zeaxanthin** — Protect against blue light damage
- **Vitamin A** — Prevents night blindness

Regular mango consumption is linked to reduced risk of age-related macular degeneration.

## 4. Heart Health Support

Studies show that mangoes may help:
- **Lower cholesterol** — Thanks to pectin fiber
- **Reduce blood pressure** — Potassium content helps
- **Decrease inflammation** — Polyphenols are anti-inflammatory

The mangiferin compound found in mangoes has shown cardioprotective effects in research.

## 5. Skin and Hair Nourishment

Alphonso provides nutrients essential for beauty:
- **Vitamin C** — Collagen production for firm skin
- **Vitamin A** — Skin cell regeneration
- **Vitamin E** — Protects against UV damage
- **Copper** — Maintains hair color

Many traditional Ayurvedic beauty treatments use mango for skin health.

## 6. Brain Function Enhancement

Mangoes support cognitive health through:
- **Vitamin B6** — Neurotransmitter production
- **Glutamine acid** — Memory and concentration
- **Iron** — Oxygen delivery to the brain

The natural sugars in mango provide quick energy for mental tasks.

## 7. Cancer-Fighting Properties

Research has identified several anti-cancer compounds in mangoes:
- **Mangiferin** — Shown to inhibit cancer cell growth
- **Quercetin** — Anti-tumor properties
- **Gallic acid** — Protective against colon cancer
- **Fisetin** — May slow cancer spread

Note: These are preventive benefits; mangoes are not a cancer treatment.

## 8. Alkalizes the Body

Despite being sweet, mangoes have an alkalizing effect:
- **Contains malic acid, tartaric acid, and citric acid**
- These acids help maintain the body's pH balance
- Alkaline environments may reduce inflammation

## 9. Anemia Prevention

Alphonso mangoes are beneficial for:
- **Iron content** — Essential for hemoglobin
- **Vitamin C** — Enhances iron absorption
- **Copper** — Supports red blood cell production

Pregnant women in India have traditionally eaten mangoes to prevent anemia.

## 10. Natural Stress Relief

Mangoes can help you relax through:
- **Magnesium** — Natural relaxant
- **B vitamins** — Support nervous system
- **Tryptophan** — Precursor to serotonin (mood hormone)

Plus, the act of eating a delicious mango is naturally mood-boosting!

## Nutritional Profile (per 100g of Alphonso)

| Nutrient | Amount | % Daily Value |
|----------|--------|---------------|
| Calories | 60 kcal | 3% |
| Carbohydrates | 15g | 5% |
| Fiber | 1.6g | 6% |
| Vitamin C | 36mg | 40% |
| Vitamin A | 54μg | 6% |
| Folate | 43μg | 11% |
| Potassium | 168mg | 4% |
| Magnesium | 10mg | 2% |

## Best Practices for Maximum Benefits

1. **Eat ripe mangoes** — Nutrient content peaks at full ripeness
2. **Don't refrigerate before ripening** — Kills nutrient development
3. **Eat the skin** — Contains additional fiber and nutrients (wash well)
4. **Pair with protein** — Balances blood sugar response
5. **Choose naturally ripened** — Carbide-ripened mangoes have fewer nutrients

## When to Eat Mangoes

- **Best time:** Morning or afternoon (not late night)
- **Ideal portion:** 1-2 mangoes per day
- **For weight management:** Eat as a snack, not after meals

## The Aamrit Advantage

Our naturally ripened Alphonso develops its full nutritional potential because:
- 5-7 day slow ripening allows complete nutrient formation
- No chemicals interfere with natural processes
- Fresh delivery means nutrients haven't degraded
- Traceable source ensures genuine Alphonso quality

---

*Ready to enjoy the healthiest mangoes? [Shop our farm-fresh Alphonso](/shop) — naturally ripened for maximum nutrition and taste.*
    `,
  },
  "ratnagiri-vs-karnataka-alphonso": {
    slug: "ratnagiri-vs-karnataka-alphonso",
    title: "Ratnagiri vs Karnataka Alphonso: Why Maharashtra Alphonso is Superior",
    excerpt:
      "Not all Alphonso is created equal. Discover why GI-tagged Ratnagiri Alphonso stands apart from Karnataka varieties.",
    image: "/img/unsplash/1605027990121-cbae9e0642df.jpg",
    category: "Guide",
    readTime: "5 min read",
    date: "March 28, 2026",
    metaDescription:
      "Compare Ratnagiri Alphonso vs Karnataka Alphonso mangoes. Learn why Maharashtra's GI-tagged Hapus is considered superior in taste, aroma, and quality.",
    keywords: [
      "ratnagiri alphonso",
      "karnataka alphonso",
      "best alphonso mango",
      "hapus comparison",
      "gi tagged alphonso",
      "maharashtra vs karnataka mango",
    ],
    content: `
## The Alphonso Question Every Buyer Should Ask

When you see "Alphonso" on a mango box, do you know where it actually comes from? Karnataka produces large quantities of mangoes sold as "Alphonso," but the difference between Karnataka Alphonso and authentic **Ratnagiri Alphonso** is significant — in taste, aroma, texture, and heritage.

As farmers with 40+ years of Alphonso cultivation in Maharashtra's Konkan belt, here's the truth about what makes Ratnagiri Alphonso genuinely superior.

## The Geography That Creates Perfection

### Ratnagiri & Raigad (Maharashtra)
- **Location:** Konkan coast, Western Ghats foothills
- **Soil:** Red lateritic soil, rich in iron and minerals
- **Climate:** Unique microclimate — Arabian Sea breeze, 25-35°C, 80%+ humidity
- **Altitude:** 50-200m above sea level
- **GI Tag:** Protected Geographical Indication since 2007
- **Our farms:** 600+ acres across 12 farms in Ratnagiri & Raigad

### Karnataka (Belgaum, Dharwad regions)
- **Location:** Northern Karnataka plateau
- **Soil:** Black cotton soil, different mineral composition
- **Climate:** Drier, less humid, hotter summers
- **Altitude:** 500-700m above sea level
- **GI Tag:** None for Alphonso (not the original terroir)

## Why Ratnagiri Alphonso is Superior

### 1. The Terroir Advantage

The **Konkan region's unique terroir** cannot be replicated:

| Factor | Ratnagiri (Maharashtra) | Karnataka |
|--------|------------------------|-----------|
| **Soil** | Red lateritic (iron-rich) | Black cotton soil |
| **Sea Influence** | Direct Arabian Sea breeze | Landlocked plateau |
| **Humidity** | 80%+ (perfect for Alphonso) | 40-60% (too dry) |
| **Temperature Swing** | Moderate (ideal ripening) | Extreme (stresses trees) |
| **Rainfall** | 3000-4000mm (monsoon-fed) | 600-800mm (needs irrigation) |

The iron-rich red soil of Ratnagiri gives the mango its distinctive **deep golden color** and **honeyed sweetness**. This cannot be achieved in Karnataka's black soil.

### 2. Taste & Aroma Comparison

| Quality | Ratnagiri Alphonso | Karnataka Alphonso |
|---------|-------------------|-------------------|
| **Sweetness** | Rich, honey-like, complex | Sweet but flat, one-dimensional |
| **Aroma** | Intense floral, fills the room | Mild, fades quickly |
| **Texture** | Buttery smooth, zero fiber | Often fibrous, grainy |
| **Aftertaste** | Lingering sweetness | Disappears quickly |
| **Color** | Deep saffron-gold | Pale yellow, uneven |
| **Skin** | Thin, easy to eat | Thicker, chewy |

**The signature "Alphonso aroma"** — that intense, room-filling fragrance when you open a box — is strongest in Ratnagiri mangoes. Karnataka Alphonso rarely achieves this aromatic intensity.

### 3. The Fiber Factor

True Ratnagiri Alphonso is virtually **fiber-free**. The flesh is so smooth it melts on your tongue. Karnataka Alphonso often has noticeable fiber strands, making the eating experience less refined.

### 4. Sugar Content & Brix Level

Ratnagiri Alphonso typically measures **18-22 Brix** (sugar content), while Karnataka varieties average 14-17 Brix. This isn't just about sweetness — higher natural sugar means:
- Better flavor complexity
- Longer shelf life when naturally ripened
- More satisfying taste experience

### 5. The GI Tag Matters

**Alphonso's GI (Geographical Indication) tag covers only Maharashtra's Konkan region** — specifically Ratnagiri, Sindhudurg, and Raigad districts. This legal protection exists because:

- The unique terroir produces distinctively superior fruit
- Centuries of cultivation expertise in the region
- Specific genetic strains adapted to local conditions

Karnataka Alphonso **does not qualify for GI protection** because it doesn't meet the terroir requirements that make Alphonso special.

## The Uncomfortable Market Reality

### Why Karnataka Alphonso Floods the Market

1. **Lower production costs** — Drier climate, cheaper land
2. **Earlier harvest** — Karnataka mangoes arrive 2-3 weeks before Ratnagiri
3. **Higher yield** — More fruit per tree (but lower quality)
4. **Price arbitrage** — Sold at "Alphonso" prices without the quality

### Common Mislabeling Practices

- Karnataka mangoes sold as "Hapus" or "Alphonso" without origin disclosure
- Boxes labeled "Konkan Alphonso" containing mixed-origin fruit
- Online sellers showing Ratnagiri photos but shipping Karnataka mangoes
- "Farm fresh" claims from aggregators buying from multiple states

## How to Identify Authentic Ratnagiri Alphonso

### Visual Cues
✅ **Deep golden-saffron color** (not pale yellow)
✅ **Small to medium size** (150-250g typically)
✅ **Smooth, thin skin** with slight wrinkles when ripe
✅ **Green stem end** that gradually yellows

### Aroma Test
✅ **Strong fragrance** from 2-3 feet away when ripe
✅ **Floral, honey notes** — not just generic "mango smell"
✅ **Aroma intensifies** as you bring it closer

### Taste Test
✅ **Zero fiber** — completely smooth flesh
✅ **Honey sweetness** with slight tang
✅ **Buttery texture** that melts
✅ **Lingering aftertaste**

### Red Flags (Likely Karnataka/Mixed Origin)
❌ Pale yellow color
❌ Large size (310g+)
❌ Thick, chewy skin
❌ Fibrous texture
❌ Mild or no aroma
❌ Flat sweetness without complexity
❌ Suspiciously low price

## Our Ratnagiri Promise at Aamrit

Every Aamrit mango comes from our **own farms in Ratnagiri and Raigad** — the heart of the GI-protected Alphonso belt. We guarantee:

### 🥭 100% Ratnagiri & Raigad Origin
- 12 owned farms, 600+ acres
- No mixed-origin fruit, ever
- Every box traceable to specific plot

### 🌿 Natural Ripening Only
- Traditional straw-bed method (5-7 days)
- Zero carbide, zero ethylene
- The aroma proves the method

### 📦 Direct Farm-to-Door
- Harvested and dispatched within 24 hours
- No middlemen, no aggregators
- You receive what we pick

### ✅ Honest Grading
- A1: Premium export quality
- A2: Excellent for families
- A3: Great value, same taste

## The Price Question

Yes, authentic Ratnagiri Alphonso costs more than Karnataka varieties. Here's why it's worth it:

| Factor | Ratnagiri | Karnataka |
|--------|-----------|-----------|
| Yield per tree | Lower | Higher |
| Labor (hand-picking) | More intensive | Often mechanical |
| Ripening | Natural (slower) | Often chemical (faster) |
| Terroir | Premium | Standard |
| **Result** | Superior taste | Average taste |

**You're not paying for a name — you're paying for 40+ years of Konkan heritage, iron-rich soil, sea breezes, and farming expertise that cannot be replicated elsewhere.**

## The Bottom Line

Karnataka produces mangoes. Ratnagiri produces **Alphonso**.

The difference is:
- 🏆 **GI-protected terroir** vs. ordinary farmland
- 🍯 **Complex honey sweetness** vs. flat sugar
- 🌸 **Intense room-filling aroma** vs. mild scent
- 🧈 **Fiber-free buttery flesh** vs. fibrous texture
- 🎨 **Deep saffron gold** vs. pale yellow

When you choose Ratnagiri Alphonso, you're choosing the original — the mango that earned the "King of Fruits" title.

---

*Taste the difference that 40+ years of Konkan heritage makes. [Shop authentic Ratnagiri Alphonso](/shop) from our family farms — every mango GI-certified and traceable to its source.*
    `,
  },
};

export async function generateStaticParams() {
  return Object.keys(BLOG_POSTS).map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = BLOG_POSTS[slug];
  if (!post) return { title: "Post not found — Aamrit" };

  return {
    title: `${post.title} | Aamrit Blog`,
    description: post.metaDescription,
    keywords: post.keywords,
    openGraph: {
      title: post.title,
      description: post.metaDescription,
      type: "article",
      images: [post.image],
    },
  };
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = BLOG_POSTS[slug];
  if (!post) notFound();

  const otherPosts = Object.values(BLOG_POSTS).filter(p => p.slug !== slug).slice(0, 2);
  const headings = extractHeadings(post.content);
  const articleHtml = markdownToHtml(post.content);

  return (
    <>
      <ShopNav />
      <ReadingProgress />
      <main className="min-h-screen bg-cream-50 pb-32">
        {/* Cinematic hero — single full-bleed photograph */}
        <section className="relative h-[88vh] min-h-[560px] sm:min-h-[640px] w-full overflow-hidden">
          <Image
            src={post.image}
            alt={post.title}
            fill
            priority
            sizes="100vw"
            className="object-cover scale-[1.02]"
          />
          {/* Deep, weighted gradient — image readable up top, type readable down low */}
          <div className="absolute inset-0 bg-gradient-to-b from-charcoal/40 via-transparent to-charcoal-900/95" />
          <div className="absolute inset-0 bg-gradient-to-t from-charcoal-900/70 via-transparent to-transparent" />

          {/* Top bar: back link */}
          <div className="absolute top-0 inset-x-0 z-10">
            <div className="max-w-7xl mx-auto px-6 lg:px-10 pt-8">
              <Link
                href="/blog"
                className="group inline-flex items-center gap-2.5 text-white/85 hover:text-white text-sm tracking-wide transition-colors"
              >
                <span aria-hidden="true" className="block w-8 h-px bg-white/60 group-hover:w-12 transition-all duration-500" />
                <span className="font-serif uppercase text-[11px] tracking-[0.28em]">All stories</span>
              </Link>
            </div>
          </div>

          {/* Bottom: title block, magazine-cover style */}
          <div className="absolute bottom-0 inset-x-0">
            <div className="max-w-5xl mx-auto px-6 sm:px-8 lg:px-10 pb-12 sm:pb-20 lg:pb-24">
              <p className="font-serif text-[10px] sm:text-xs uppercase tracking-[0.32em] text-gold-300/95 mb-5 sm:mb-6 flex flex-wrap items-center gap-x-3 gap-y-1">
                <span>{post.category}</span>
                <span aria-hidden="true" className="text-white/40">/</span>
                <span className="text-white/70">{post.date}</span>
                <span aria-hidden="true" className="text-white/40">/</span>
                <span className="text-white/70">{post.readTime}</span>
              </p>
              <h1 className="font-serif text-white leading-[1.02] sm:leading-[0.98] tracking-tight text-[clamp(2rem,6vw,5.5rem)] max-w-4xl">
                {post.title}
              </h1>
              <p className="mt-5 sm:mt-7 max-w-2xl text-base sm:text-xl text-white/85 leading-relaxed font-light">
                {post.excerpt}
              </p>
            </div>
          </div>
        </section>

        {/* Article body */}
        <article className="relative">
          <div className="mx-auto max-w-7xl px-6 lg:px-10 pt-16 sm:pt-24 lg:pt-28 pb-16 grid grid-cols-1 lg:grid-cols-[minmax(0,720px)_minmax(0,240px)] lg:gap-x-16 xl:gap-x-24 lg:justify-center">
            <div
              className="prose prose-lg max-w-none lg:col-start-1
                prose-headings:font-serif prose-headings:text-charcoal-900 prose-headings:font-normal prose-headings:tracking-tight prose-headings:scroll-mt-28
                prose-h2:text-[28px] sm:prose-h2:text-[40px] prose-h2:mt-16 sm:prose-h2:mt-20 prose-h2:mb-6 sm:prose-h2:mb-7 prose-h2:leading-[1.1]
                prose-h3:text-xl sm:prose-h3:text-2xl prose-h3:mt-10 sm:prose-h3:mt-12 prose-h3:mb-4 prose-h3:leading-tight prose-h3:text-charcoal
                prose-p:text-charcoal/82 prose-p:leading-[1.8] sm:prose-p:leading-[1.85] prose-p:mb-6 sm:prose-p:mb-7 prose-p:font-light prose-p:text-[1.0125rem] sm:prose-p:text-[1.075rem]
                prose-a:text-charcoal-900 prose-a:underline prose-a:underline-offset-[5px] prose-a:decoration-gold-500 prose-a:decoration-2 hover:prose-a:decoration-saffron prose-a:transition-colors
                prose-strong:text-charcoal-900 prose-strong:font-semibold
                prose-em:text-charcoal/70 prose-em:font-serif
                prose-ul:text-charcoal/82 prose-ol:text-charcoal/82 prose-ul:my-6 sm:prose-ul:my-7 prose-ol:my-6 sm:prose-ol:my-7 prose-ul:font-light prose-ol:font-light prose-ul:pl-2 prose-ol:pl-2 prose-ul:list-disc prose-ol:list-decimal
                prose-li:my-2 sm:prose-li:my-2.5 prose-li:leading-relaxed prose-li:marker:text-gold-600 prose-li:marker:font-serif
                [&_table]:block [&_table]:overflow-x-auto [&_table]:whitespace-nowrap sm:[&_table]:table sm:[&_table]:whitespace-normal
                prose-table:text-[0.95rem] prose-table:border-y prose-table:border-charcoal/15 prose-table:my-8 sm:prose-table:my-10 prose-table:w-full
                prose-th:font-serif prose-th:font-normal prose-th:text-charcoal-900 prose-th:uppercase prose-th:tracking-[0.12em] prose-th:text-xs prose-th:px-4 prose-th:py-4 prose-th:text-left prose-th:border-b prose-th:border-charcoal/20 prose-th:bg-cream-50
                prose-td:px-4 prose-td:py-3.5 prose-td:border-b prose-td:border-cream-200 prose-td:text-charcoal/80 prose-td:font-light
                prose-blockquote:border-l-2 prose-blockquote:border-gold-500 prose-blockquote:py-3 prose-blockquote:px-6 sm:prose-blockquote:px-8 prose-blockquote:my-8 sm:prose-blockquote:my-10 prose-blockquote:font-serif prose-blockquote:italic prose-blockquote:text-charcoal-900 prose-blockquote:text-[1.2rem] sm:prose-blockquote:text-[1.35rem] prose-blockquote:leading-[1.5] prose-blockquote:bg-cream-50/60
                [&_blockquote_p]:m-0 [&_blockquote_p]:font-serif [&_blockquote_p]:text-inherit
                prose-hr:border-0 prose-hr:my-12 sm:prose-hr:my-16 prose-hr:h-2 prose-hr:bg-no-repeat prose-hr:bg-center prose-hr:[background-image:linear-gradient(90deg,transparent,theme(colors.gold.500)_50%,transparent)] prose-hr:[background-size:60%_1px]
                [&_p:first-of-type::first-letter]:font-serif [&_p:first-of-type::first-letter]:text-[4.5em] sm:[&_p:first-of-type::first-letter]:text-[5.5em] [&_p:first-of-type::first-letter]:leading-[0.85] [&_p:first-of-type::first-letter]:float-left [&_p:first-of-type::first-letter]:pr-3 sm:[&_p:first-of-type::first-letter]:pr-4 [&_p:first-of-type::first-letter]:pt-2 [&_p:first-of-type::first-letter]:text-charcoal-900 [&_p:first-of-type::first-letter]:font-semibold"
              dangerouslySetInnerHTML={{ __html: articleHtml }}
            />

            {/* Sticky TOC — desktop only, lives in second grid column */}
            <aside className="hidden lg:block lg:col-start-2 lg:row-start-1">
              <div className="sticky top-24 max-h-[calc(100vh-8rem)] overflow-y-auto pr-2">
                <TableOfContents headings={headings} />
              </div>
            </aside>
          </div>

          {/* Single quiet ornamental break */}
          <div className="max-w-[720px] mx-auto px-6 lg:px-8">
            <div className="flex items-center gap-5">
              <span className="block h-px flex-1 bg-charcoal/15" />
              <svg className="w-2 h-2 text-gold-500" viewBox="0 0 8 8" fill="currentColor" aria-hidden="true">
                <circle cx="4" cy="4" r="3" />
              </svg>
              <span className="block h-px flex-1 bg-charcoal/15" />
            </div>
          </div>

          {/* Filed under — quiet text line */}
          <div className="max-w-[720px] mx-auto px-6 lg:px-8 mt-14 text-center">
            <p className="font-serif text-[11px] uppercase tracking-[0.28em] text-charcoal/45 mb-4">
              Filed under
            </p>
            <p className="text-charcoal/70 font-light">
              {post.keywords.slice(0, 5).join(" · ")}
            </p>
          </div>

          {/* Quiet, gold-bordered CTA */}
          <div className="max-w-3xl mx-auto px-6 lg:px-8 mt-16 sm:mt-20">
            <div className="relative border border-gold-600/40 bg-gradient-to-b from-cream-50 to-cream-100/50 px-6 py-12 sm:px-16 sm:py-16 text-center shadow-soft transition-shadow duration-500 hover:shadow-e2">
              <p className="font-serif text-[11px] uppercase tracking-[0.32em] text-gold-700 mb-5">
                From our orchards
              </p>
              <h3 className="font-serif text-[28px] sm:text-[40px] text-charcoal-900 leading-[1.1] tracking-tight max-w-md mx-auto">
                Taste the real Alphonso.
              </h3>
              <p className="mt-5 sm:mt-6 mx-auto max-w-md text-charcoal/65 leading-relaxed font-light">
                Farm-fresh, naturally ripened, delivered across India. Every
                mango traceable to our 22,000 trees in Ratnagiri &amp; Raigad.
              </p>
              <Link
                href="/shop"
                className="group mt-8 sm:mt-9 inline-flex items-center gap-3 px-7 sm:px-9 py-3.5 bg-cream-50 border border-gold-600/60 hover:border-gold-600 hover:bg-gold-50 hover:shadow-soft transition-all duration-300"
              >
                <span className="font-serif text-[11px] uppercase tracking-[0.32em] text-gold-700 group-hover:text-gold-600">
                  Visit the shop
                </span>
                <span aria-hidden="true" className="text-gold-700 transition-transform duration-300 group-hover:translate-x-1">&rarr;</span>
              </Link>
            </div>
          </div>
        </article>

        {/* Related */}
        {otherPosts.length > 0 && (
          <section className="max-w-6xl mx-auto px-6 lg:px-8 mt-20 sm:mt-28 pt-16 sm:pt-20 border-t border-charcoal/10">
            <p className="font-serif text-[11px] uppercase tracking-[0.32em] text-gold-700 text-center mb-4">
              Continue reading
            </p>
            <h2 className="font-serif text-[28px] sm:text-4xl text-charcoal-900 text-center tracking-tight mb-12 sm:mb-16">
              More from the journal
            </h2>
            <div className="grid md:grid-cols-2 gap-x-10 lg:gap-x-12 gap-y-14 sm:gap-y-16">
              {otherPosts.map((relatedPost) => (
                <Link
                  key={relatedPost.slug}
                  href={`/blog/${relatedPost.slug}`}
                  className="group block transition-transform duration-500 ease-out hover:-translate-y-1"
                >
                  <div className="relative aspect-[16/10] overflow-hidden bg-cream-100 shadow-soft transition-shadow duration-500 group-hover:shadow-e3">
                    <Image
                      src={relatedPost.image}
                      alt={relatedPost.title}
                      fill
                      sizes="(max-width: 768px) 100vw, 50vw"
                      className="object-cover transition-transform duration-[1100ms] ease-out group-hover:scale-[1.04]"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-charcoal-900/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                  </div>
                  <p className="mt-5 sm:mt-6 font-serif text-[11px] uppercase tracking-[0.28em] text-gold-700">
                    <span>{relatedPost.category}</span>
                    <span aria-hidden="true" className="mx-2.5 text-charcoal/30">/</span>
                    <span className="text-charcoal/55">{relatedPost.date}</span>
                  </p>
                  <h3 className="mt-3 sm:mt-4 font-serif text-2xl sm:text-[28px] text-charcoal-900 leading-[1.2] tracking-tight transition-colors duration-300 group-hover:text-gold-700">
                    {relatedPost.title}
                  </h3>
                  <p className="mt-3 text-charcoal/65 leading-relaxed font-light line-clamp-2">
                    {relatedPost.excerpt}
                  </p>
                  <div className="mt-5 inline-flex items-center gap-2.5 text-gold-700">
                    <span className="font-serif text-[11px] uppercase tracking-[0.28em]">Read the story</span>
                    <span aria-hidden="true" className="block h-px w-8 bg-gold-600 transition-all duration-500 group-hover:w-14" />
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </main>
    </>
  );
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-");
}

function extractHeadings(markdown: string): { id: string; text: string }[] {
  const lines = markdown.split("\n");
  const out: { id: string; text: string }[] = [];
  for (const line of lines) {
    const m = line.match(/^##\s+(.+?)\s*$/);
    if (m) {
      const text = m[1].trim();
      out.push({ id: slugify(text), text });
    }
  }
  return out;
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function inline(raw: string): string {
  // Order matters: escape, then links, then bold, then em, then emoji wrap.
  let s = escapeHtml(raw);
  s = s.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>');
  s = s.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  s = s.replace(/(^|[^*])\*([^*\n]+)\*/g, "$1<em>$2</em>");
  s = s.replace(/✅/g, '<span class="text-leaf">✅</span>');
  s = s.replace(/❌/g, '<span class="text-red-500">❌</span>');
  return s;
}

function markdownToHtml(markdown: string): string {
  const lines = markdown.replace(/\r\n/g, "\n").split("\n");
  const out: string[] = [];

  // List/table accumulators
  let listType: "ul" | "ol" | null = null;
  let listItems: string[] = [];
  let tableRows: string[][] = [];
  let tableHasHeader = false;

  const flushList = () => {
    if (!listType) return;
    out.push(`<${listType}>`);
    for (const item of listItems) out.push(`<li>${inline(item)}</li>`);
    out.push(`</${listType}>`);
    listType = null;
    listItems = [];
  };

  const flushTable = () => {
    if (tableRows.length === 0) return;
    const parts: string[] = ["<table>"];
    let bodyStart = 0;
    if (tableHasHeader) {
      parts.push("<thead><tr>");
      for (const cell of tableRows[0]) parts.push(`<th>${inline(cell)}</th>`);
      parts.push("</tr></thead>");
      bodyStart = 1;
    }
    parts.push("<tbody>");
    for (let i = bodyStart; i < tableRows.length; i++) {
      parts.push("<tr>");
      for (const cell of tableRows[i]) parts.push(`<td>${inline(cell)}</td>`);
      parts.push("</tr>");
    }
    parts.push("</tbody></table>");
    out.push(parts.join(""));
    tableRows = [];
    tableHasHeader = false;
  };

  const isTableSeparator = (cells: string[]) =>
    cells.length > 0 && cells.every((c) => /^:?-+:?$/.test(c.trim()));

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const trimmed = line.trim();

    // Blank line — flush open blocks
    if (trimmed === "") {
      flushList();
      flushTable();
      continue;
    }

    // Horizontal rule
    if (/^(---+|\*\*\*+|___+)$/.test(trimmed)) {
      flushList();
      flushTable();
      out.push("<hr />");
      continue;
    }

    // Headings
    const h3 = trimmed.match(/^###\s+(.+)$/);
    const h2 = trimmed.match(/^##\s+(.+)$/);
    const h1 = trimmed.match(/^#\s+(.+)$/);
    if (h1 || h2 || h3) {
      flushList();
      flushTable();
      const m = (h1 || h2 || h3) as RegExpMatchArray;
      const level = h1 ? 1 : h2 ? 2 : 3;
      const text = m[1].trim();
      out.push(`<h${level} id="${slugify(text)}">${inline(text)}</h${level}>`);
      continue;
    }

    // Table row: starts and ends with |
    if (/^\|.*\|$/.test(trimmed)) {
      flushList();
      const cells = trimmed
        .slice(1, -1)
        .split("|")
        .map((c) => c.trim());
      if (isTableSeparator(cells)) {
        // Mark prior row as header; do not emit separator.
        if (tableRows.length === 1) tableHasHeader = true;
        continue;
      }
      tableRows.push(cells);
      continue;
    } else if (tableRows.length > 0) {
      flushTable();
    }

    // Unordered list item
    const ul = trimmed.match(/^[-*]\s+(.+)$/);
    if (ul) {
      flushTable();
      if (listType !== "ul") {
        flushList();
        listType = "ul";
      }
      listItems.push(ul[1]);
      continue;
    }

    // Ordered list item
    const ol = trimmed.match(/^\d+\.\s+(.+)$/);
    if (ol) {
      flushTable();
      if (listType !== "ol") {
        flushList();
        listType = "ol";
      }
      listItems.push(ol[1]);
      continue;
    }

    // Blockquote
    const bq = trimmed.match(/^>\s?(.*)$/);
    if (bq) {
      flushList();
      flushTable();
      out.push(`<blockquote><p>${inline(bq[1])}</p></blockquote>`);
      continue;
    }

    // Paragraph
    flushList();
    flushTable();
    out.push(`<p>${inline(trimmed)}</p>`);
  }

  flushList();
  flushTable();
  return out.join("\n");
}
