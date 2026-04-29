import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const NG_WORDS = [
  'ジブリ',
  '魔女の宅急便',
  '魔女宅',
  'キキ',
  'トトロ',
  '宮崎駿',
  'ジブリ風',
  'アニメ風',
  '魔女',
  '宅急便',
  '今だけ',
  '絶対',
  '必見',
  'お得',
  '期間限定',
  '弊店',
  '当店',
  '皆様',
  '!!!',
];

function noNgWords(text: string, ctx: z.RefinementCtx, fieldName: string) {
  const found = NG_WORDS.filter((w) => text.includes(w));
  if (found.length > 0) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: `${fieldName} が AGENTS.md Don'tリスト違反: ${found.join(', ')}`,
    });
  }
}

const chapters = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/chapters' }),
  schema: ({ image }) =>
    z
      .object({
        order: z.number().int().min(0).max(99),
        id: z.string().min(1),
        eyebrow: z.string().max(80),
        title: z.string().max(40).superRefine((v, ctx) => noNgWords(v, ctx, 'title')),
        postmark: z.string().max(60).optional(),
        narrator: z.enum(['owner', 'brand', 'girl']),
        layout: z
          .enum(['cover', 'spread', 'sectionLR', 'sectionRL', 'centered', 'gallery', 'epilogue'])
          .default('sectionLR'),
        mainImage: image().optional(),
        fairyImage: image().optional(),
        poseImages: z.array(image()).max(8).optional(),
        poseCaptions: z.array(z.string().max(20)).max(8).optional(),
        notePin: z
          .object({
            tilt: z.enum(['l', 'r']).default('l'),
            text: z.string().max(80),
          })
          .optional(),
        cta: z
          .object({
            kind: z.enum(['textLink', 'stampCta']),
            label: z.string().max(40),
            sublabel: z.string().max(60).optional(),
            href: z.string().url(),
          })
          .optional(),
      })
      .superRefine((value, ctx) => {
        noNgWords(value.eyebrow, ctx, 'eyebrow');
        if (value.notePin) noNgWords(value.notePin.text, ctx, 'notePin.text');
      }),
});

export const collections = { chapters };
