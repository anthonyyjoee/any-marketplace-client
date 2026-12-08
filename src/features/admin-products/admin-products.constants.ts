import type { ProductListQuery } from './products.api';

export const PRODUCT_STATUSES = ['draft', 'active', 'archived'] as const;
export type ProductStatus = (typeof PRODUCT_STATUSES)[number];
export const PRODUCT_TYPES = ['physical', 'digital'] as const;
export type ProductType = (typeof PRODUCT_TYPES)[number];
/** How a digital product reaches the buyer: a file to download, or a license key. */
export const DIGITAL_DELIVERIES = ['file', 'license_key'] as const;
/** Statuses the admin picks; archiving has its own action. */
export const EDITABLE_STATUSES = ['draft', 'active'] as const;

/** The list's sorts, as the API names them; without one it shows the latest edits first. */
export const PRODUCT_SORTS = [
  'updatedAt:desc',
  'createdAt:desc',
  'createdAt:asc',
  'name:asc',
] as const satisfies readonly NonNullable<ProductListQuery['sort']>[];
export const DEFAULT_PRODUCT_SORT = 'updatedAt:desc';

export const PRODUCTS_PAGE_SIZE = 20;
/** The API refuses longer searches. */
export const SEARCH_MAX_LENGTH = 100;
/** URL keys of the list's filters, next to the shared page, sort and search keys. */
export const STATUS_PARAM = 'status';
export const TYPE_PARAM = 'type';

/** The API's limits: whole rupiah up to Rp 1 billion, and stock up to a million. */
export const MAX_PRICE = 1_000_000_000;
export const MAX_STOCK = 1_000_000;
export const PRODUCT_NAME_MAX_LENGTH = 120;
export const PRODUCT_DESCRIPTION_MAX_LENGTH = 10_000;
/** Search engines show about this much of a title and description. */
export const SEO_TITLE_MAX_LENGTH = 70;
export const SEO_DESCRIPTION_MAX_LENGTH = 160;
export const SKU_MAX_LENGTH = 64;
export const SKU_PATTERN = /^[A-Z0-9][A-Z0-9._-]*$/;
/** 100 kg, the most a courier rate is asked for; sizes up to 3 m. */
export const MAX_WEIGHT_G = 100_000;
export const MAX_DIMENSION_CM = 300;
/** Options such as size: up to 3, each with up to 20 values, and up to 100 variants in all. */
export const MAX_OPTIONS = 3;
export const MAX_OPTION_VALUES = 20;
export const MAX_VARIANTS = 100;
export const OPTION_NAME_MAX_LENGTH = 40;

/** TanStack Query keys: every list under `lists()`, so one write can refresh them all. */
export const productKeys = {
  all: ['admin', 'products'] as const,
  lists: () => [...productKeys.all, 'list'] as const,
  list: (query: ProductListQuery) => [...productKeys.lists(), query] as const,
  detail: (id: string) => [...productKeys.all, 'detail', id] as const,
};

/** Images per product; the first one is the main image in lists and search results. */
export const MAX_IMAGES = 10;
export const MAX_IMAGE_MB = 10;
export const MAX_IMAGE_BYTES = MAX_IMAGE_MB * 1024 * 1024;
/** What the API turns into WebP; HEIC covers iPhone photos. */
export const IMAGE_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/avif',
  'image/heic',
  'image/heif',
] as const;
/** Screen readers read alt text aloud; longer descriptions belong in the product text. */
export const ALT_TEXT_MAX_LENGTH = 150;

/** Files per digital product, e.g. an e-book as PDF and EPUB, each up to 100 MB. */
export const MAX_DIGITAL_FILES = 5;
export const MAX_DIGITAL_FILE_MB = 100;
export const MAX_DIGITAL_FILE_BYTES = MAX_DIGITAL_FILE_MB * 1024 * 1024;
export const FILENAME_MAX_LENGTH = 255;
/** License keys: one per line, up to 1000 per import, each up to 200 characters. */
export const MAX_KEYS_PER_IMPORT = 1000;
export const LICENSE_KEY_MAX_LENGTH = 200;
