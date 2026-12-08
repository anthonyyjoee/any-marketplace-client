/** The API's limit on a category name, in each language. */
export const CATEGORY_NAME_MAX_LENGTH = 60;

/** Every category, as the admin list shows them; all category writes refresh it. */
export const CATEGORIES_QUERY_KEY = ['admin', 'categories'] as const;
