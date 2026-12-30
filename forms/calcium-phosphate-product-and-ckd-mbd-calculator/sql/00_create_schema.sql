-- Every table, function and domain of this form lives in its own schema,
-- named for the form, so no two forms' names can collide; see
-- spec/form-namespacing/.
CREATE SCHEMA IF NOT EXISTS calcium_phosphate_product_and_ckd_mbd_calculator;

COMMENT ON SCHEMA calcium_phosphate_product_and_ckd_mbd_calculator IS
    'Namespace for the CKD-MBD Calcium-Phosphate Product (Ca × PO₄) Calculator form''s tables, functions and domains.';
