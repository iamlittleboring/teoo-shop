export const LIST_FIELDS = [
    "*collection",
    "*images",
    "*type",
    "*categories",
    "*variants",
    "*variants.calculated_price",
    "*variants.options",
    "+variants.inventory_quantity",
    "+variants.manage_inventory",
    "*variants.preorder_variant",
    "+thumbnail",
    "+metadata",
].join(",");

export const DETAIL_FIELDS = `${LIST_FIELDS},*options`;

export const PAGE_SIZE = 100;
