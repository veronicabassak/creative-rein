import { defineConfig } from 'tinacms';
import type { Template, TinaField } from 'tinacms';

/**
 * TinaCMS: the editor Charlie uses at creativerein.co.uk/admin.
 *
 * Every collection and section template here mirrors src/content.config.ts.
 * If you add or rename a field there, change it here too (and the other way
 * round), or Tina and the site will disagree about what a page contains.
 *
 * Saving in the editor commits to GitHub; Netlify then rebuilds the site.
 */

// Netlify sets HEAD to the branch being built. Locally we edit main.
const branch = process.env.HEAD || process.env.GITHUB_BRANCH || 'main';

// ---------------------------------------------------------------------------
// Shared fields

const focusField: TinaField = {
  type: 'string',
  name: 'focus',
  label: 'Crop position',
  description:
    'Which part of the photo stays visible when it is cropped: top, center or bottom, or a percentage from the top such as 30%. Leave empty for the middle.',
};

const imageFields: TinaField[] = [
  { type: 'image', name: 'src', label: 'Photo', required: true },
  {
    type: 'string',
    name: 'alt',
    label: 'Description',
    description: 'Describe the photo for people who cannot see it, e.g. "Poppet looking over his stable door".',
    required: true,
  },
  focusField,
];

const imageField = (name = 'image', label = 'Photo'): TinaField => ({
  type: 'object',
  name,
  label,
  fields: imageFields,
});

const linkField = (name = 'link', label = 'Button'): TinaField => ({
  type: 'object',
  name,
  label,
  fields: [
    { type: 'string', name: 'label', label: 'Button text', required: true },
    {
      type: 'string',
      name: 'href',
      label: 'Goes to',
      description: 'A page on the site such as /contact/ or a full web address starting with https://',
      required: true,
    },
  ],
});

const sectionId: TinaField = {
  type: 'string',
  name: 'id',
  label: 'Section ID',
  description: 'Optional. Used for links that jump to this section, e.g. /bookings/#events. Lowercase, no spaces.',
};

const backgroundField: TinaField = {
  type: 'string',
  name: 'background',
  label: 'Background',
  options: [
    { value: 'plain', label: 'Light' },
    { value: 'oat', label: 'Oat (beige)' },
  ],
};

const shapeField: TinaField = {
  type: 'string',
  name: 'imageShape',
  label: 'Photo shape',
  options: [
    { value: 'landscape', label: 'Wide' },
    { value: 'square', label: 'Square' },
    { value: 'portrait', label: 'Tall (best for phone photos)' },
  ],
};

const paragraphs = (name: string, label: string, required = false): TinaField => ({
  type: 'string',
  name,
  label,
  required,
  description: 'Leave an empty line between paragraphs. Start a line with "- " for a bullet point.',
  ui: { component: 'textarea' },
});

// ---------------------------------------------------------------------------
// Page sections. Template names must match _template values in the content.
//
// Tina builds one GraphQL query for all section types, so a field name used in
// two templates (heading, items, name...) must be required in both or neither.
// Section fields are therefore all optional in the editor; the site build
// still checks them against src/content.config.ts.

const withoutRequired = (fields: TinaField[]): TinaField[] =>
  fields.map((field) => {
    const { required: _required, ...rest } = field as TinaField & { required?: boolean };
    const copy = { ...rest } as TinaField & { fields?: TinaField[] };
    if (copy.fields) copy.fields = withoutRequired(copy.fields);
    return copy as TinaField;
  });

const section = (template: Template): Template => ({
  ...template,
  fields: withoutRequired(template.fields as TinaField[]),
});

const hero: Template = {
  name: 'hero',
  label: 'Top of page (big heading and photo)',
  ui: { itemProps: (item) => ({ label: `Top of page: ${item?.heading ?? ''}` }) },
  fields: [
    {
      type: 'string',
      name: 'variant',
      label: 'Style',
      options: [
        { value: 'page', label: 'Normal page' },
        { value: 'home', label: 'Home page (with the list of options)' },
      ],
    },
    { type: 'string', name: 'heading', label: 'Heading', required: true },
    { type: 'string', name: 'tagline', label: 'Line under the heading' },
    { type: 'string', name: 'lede', label: 'Introduction', ui: { component: 'textarea' } },
    imageField(),
    {
      type: 'object',
      name: 'paths',
      label: 'Options list (home page only)',
      list: true,
      ui: { itemProps: (item) => ({ label: item?.title }) },
      fields: [
        { type: 'string', name: 'title', label: 'Title', required: true },
        { type: 'string', name: 'detail', label: 'Smaller line', required: true },
        { type: 'string', name: 'href', label: 'Goes to', required: true },
      ],
    },
    {
      type: 'boolean',
      name: 'showNextEvent',
      label: 'Show the next event (home page only)',
    },
  ],
};

const textPhoto: Template = {
  name: 'textPhoto',
  label: 'Text with photo',
  ui: { itemProps: (item) => ({ label: `Text with photo: ${item?.heading ?? ''}` }) },
  fields: [
    { type: 'string', name: 'heading', label: 'Heading', required: true },
    { type: 'string', name: 'tagline', label: 'Line under the heading' },
    paragraphs('body', 'Text', true),
    imageField('image', 'Main photo'),
    {
      type: 'object',
      name: 'moreImages',
      label: 'Smaller photos under the main one (up to 2)',
      list: true,
      ui: { max: 2, itemProps: (item) => ({ label: item?.alt }) },
      fields: imageFields,
    },
    {
      type: 'string',
      name: 'imageSide',
      label: 'Photo side',
      options: [
        { value: 'left', label: 'Left' },
        { value: 'right', label: 'Right' },
      ],
    },
    shapeField,
    backgroundField,
    linkField(),
    sectionId,
  ],
};

const list: Template = {
  name: 'list',
  label: 'List',
  ui: { itemProps: (item) => ({ label: `List: ${item?.heading ?? ''}` }) },
  fields: [
    { type: 'string', name: 'heading', label: 'Heading', required: true },
    { type: 'string', name: 'intro', label: 'Introduction', ui: { component: 'textarea' } },
    {
      type: 'string',
      name: 'style',
      label: 'Layout',
      options: [
        { value: 'columns', label: 'Columns with photos and bullet points' },
        { value: 'pairs', label: 'Short items, two per row' },
        { value: 'steps', label: 'Numbered steps' },
      ],
    },
    {
      type: 'object',
      name: 'items',
      label: 'Items',
      list: true,
      ui: { itemProps: (item) => ({ label: item?.title || item?.text?.slice(0, 40) }) },
      fields: [
        { type: 'string', name: 'title', label: 'Title' },
        { type: 'string', name: 'text', label: 'Text', ui: { component: 'textarea' } },
        imageField(),
        { type: 'string', name: 'points', label: 'Bullet points', list: true },
      ],
    },
    { type: 'string', name: 'note', label: 'Closing sentence' },
    shapeField,
    backgroundField,
    linkField(),
    sectionId,
  ],
};

const eventList: Template = {
  name: 'eventList',
  label: 'Upcoming events',
  ui: { itemProps: (item) => ({ label: `Upcoming events: ${item?.heading ?? ''}` }) },
  fields: [
    { type: 'string', name: 'heading', label: 'Heading', required: true },
    { type: 'string', name: 'intro', label: 'Introduction', ui: { component: 'textarea' } },
    {
      type: 'number',
      name: 'limit',
      label: 'How many to show',
      description: '0 shows every upcoming event.',
    },
    { type: 'string', name: 'emptyText', label: 'Text when nothing is on' },
    linkField('moreLink', 'Link under the list'),
    sectionId,
  ],
};

const gallery: Template = {
  name: 'gallery',
  label: 'Photo gallery',
  ui: { itemProps: (item) => ({ label: `Photos: ${item?.heading ?? item?.layout ?? ''}` }) },
  fields: [
    { type: 'string', name: 'heading', label: 'Heading' },
    { type: 'string', name: 'intro', label: 'Introduction' },
    {
      type: 'string',
      name: 'layout',
      label: 'Layout',
      options: [
        { value: 'grid', label: 'Grid of tall photos with names' },
        { value: 'strip', label: 'One row of photos (2 to 4)' },
        { value: 'mosaic', label: 'One big photo with 4 smaller ones' },
      ],
    },
    {
      type: 'object',
      name: 'items',
      label: 'Photos',
      list: true,
      ui: { itemProps: (item) => ({ label: item?.name || item?.alt }) },
      fields: [...imageFields, { type: 'string', name: 'name', label: 'Name tag (grid only)' }],
    },
    sectionId,
  ],
};

const priceList: Template = {
  name: 'priceList',
  label: 'Prices',
  ui: { itemProps: (item) => ({ label: `Prices: ${item?.heading ?? ''}` }) },
  fields: [
    { type: 'string', name: 'heading', label: 'Heading', required: true },
    { type: 'string', name: 'intro', label: 'Introduction' },
    {
      type: 'object',
      name: 'items',
      label: 'Prices',
      list: true,
      ui: { itemProps: (item) => ({ label: item?.name }) },
      fields: [
        { type: 'string', name: 'name', label: 'What', required: true },
        { type: 'string', name: 'detail', label: 'Smaller line' },
        { type: 'string', name: 'price', label: 'Price', required: true },
      ],
    },
    { type: 'string', name: 'note', label: 'Note under the prices' },
    sectionId,
  ],
};

const bookingBanner: Template = {
  name: 'bookingBanner',
  label: 'Green panel with a button',
  ui: { itemProps: (item) => ({ label: `Panel: ${item?.heading ?? ''}` }) },
  fields: [
    { type: 'string', name: 'heading', label: 'Heading', required: true },
    { type: 'string', name: 'text', label: 'Text', ui: { component: 'textarea' } },
    linkField('button', 'Button'),
    { type: 'boolean', name: 'showContact', label: 'Show phone number and email' },
    sectionId,
  ],
};

const contactForm: Template = {
  name: 'contactForm',
  label: 'Contact form',
  ui: { itemProps: (item) => ({ label: `Contact form: ${item?.heading ?? ''}` }) },
  fields: [
    { type: 'string', name: 'heading', label: 'Heading', required: true },
    { type: 'string', name: 'intro', label: 'Introduction', ui: { component: 'textarea' } },
    {
      type: 'string',
      name: 'successPath',
      label: 'Page shown after sending',
      description: 'Normally /thank-you/',
    },
    sectionId,
  ],
};

// ---------------------------------------------------------------------------

const dateTimePattern = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/;
const validateDateTime = (value?: string) =>
  value && !dateTimePattern.test(value) ? 'Write it like 2027-03-14T10:00 (year-month-day, T, 24-hour time).' : undefined;

export default defineConfig({
  branch,
  clientId: process.env.TINA_CLIENT_ID ?? null,
  token: process.env.TINA_TOKEN ?? null,

  build: {
    outputFolder: 'admin',
    publicFolder: 'public',
  },

  // Photos go into src/assets/images, where Astro resizes them at build time.
  // Content stores them as "/images/file.jpg".
  media: {
    tina: {
      publicFolder: 'src/assets',
      mediaRoot: 'images',
    },
    // The site can only resize these formats. iPhone/iPad photos (HEIC) are
    // converted to JPEG by Safari when uploaded.
    accept: ['image/jpeg', 'image/png', 'image/webp'],
  },

  schema: {
    collections: [
      {
        name: 'page',
        label: 'Pages',
        path: 'src/content/pages',
        format: 'json',
        ui: {
          // Opens the page next to the form so Charlie sees changes as she types.
          // The file name becomes the web address: riding.json → /riding/, home.json → /
          router: ({ document }) =>
            document._sys.filename === 'home' ? '/' : `/${document._sys.filename}/`,
          filename: {
            description: 'Becomes the web address. Lowercase words with dashes, e.g. about-us',
            slugify: (values) =>
              (values?.title ?? '')
                .toLowerCase()
                .replace(/[^a-z0-9]+/g, '-')
                .replace(/^-|-$/g, ''),
          },
        },
        fields: [
          { type: 'string', name: 'title', label: 'Title in Google and the browser tab', required: true, isTitle: true },
          {
            type: 'string',
            name: 'description',
            label: 'Description in Google',
            required: true,
            ui: { component: 'textarea' },
          },
          { type: 'boolean', name: 'noindex', label: 'Hide from Google' },
          {
            type: 'object',
            name: 'sections',
            label: 'Sections',
            list: true,
            templates: [hero, textPhoto, list, eventList, gallery, priceList, bookingBanner, contactForm].map(section),
          },
        ],
      },
      {
        name: 'event',
        label: 'Events',
        path: 'src/content/events',
        format: 'md',
        ui: {
          filename: {
            description: 'A short name for the file, e.g. easter-pony-party-2027',
            slugify: (values) =>
              `${values?.title ?? ''} ${(values?.start ?? '').slice(0, 10)}`
                .toLowerCase()
                .replace(/[^a-z0-9]+/g, '-')
                .replace(/^-|-$/g, ''),
          },
        },
        fields: [
          { type: 'string', name: 'title', label: 'Event name', required: true, isTitle: true },
          {
            type: 'string',
            name: 'start',
            label: 'Starts',
            description: 'UK time, written like 2027-03-14T10:00',
            required: true,
            ui: { validate: validateDateTime },
          },
          {
            type: 'string',
            name: 'end',
            label: 'Ends',
            description: 'UK time, written like 2027-03-14T12:00',
            required: true,
            ui: { validate: validateDateTime },
          },
          { type: 'string', name: 'price', label: 'Price', description: 'e.g. £15 per child', required: true },
          { type: 'string', name: 'location', label: 'Where' },
          { type: 'string', name: 'includes', label: "What's included", list: true },
          imageField('image', 'Poster or photo'),
          {
            type: 'string',
            name: 'bookingUrl',
            label: 'Booking link',
            description: 'Where the Book button goes. Leave empty to send people to the contact page.',
          },
          { type: 'boolean', name: 'soldOut', label: 'Fully booked' },
        ],
      },
      {
        name: 'settings',
        label: 'Site settings (menu, contact details)',
        path: 'src/content/settings',
        format: 'json',
        ui: { allowedActions: { create: false, delete: false } },
        fields: [
          { type: 'string', name: 'name', label: 'Business name', required: true },
          { type: 'string', name: 'tagline', label: 'Tagline', required: true },
          { type: 'string', name: 'phone', label: 'Phone', required: true },
          { type: 'string', name: 'email', label: 'Email', required: true },
          { type: 'string', name: 'address', label: 'Address lines', list: true },
          { type: 'string', name: 'mapUrl', label: 'Map link', required: true },
          {
            type: 'object',
            name: 'nav',
            label: 'Top menu',
            description: 'Keep it to five links so it fits on one row.',
            list: true,
            ui: { itemProps: (item) => ({ label: item?.label }) },
            fields: [
              { type: 'string', name: 'label', label: 'Text', required: true },
              { type: 'string', name: 'href', label: 'Goes to', required: true },
            ],
          },
          {
            type: 'object',
            name: 'footerNav',
            label: 'Footer links',
            list: true,
            ui: { itemProps: (item) => ({ label: item?.label }) },
            fields: [
              { type: 'string', name: 'label', label: 'Text', required: true },
              { type: 'string', name: 'href', label: 'Goes to', required: true },
            ],
          },
          linkField('bookButton', 'Book button in the header'),
        ],
      },
    ],
  },
});
