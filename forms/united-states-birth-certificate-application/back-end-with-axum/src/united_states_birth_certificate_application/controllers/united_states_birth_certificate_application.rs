#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::united_states_birth_certificate_applications::Model;
use crate::support::validation::{TEXT_MAX, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub applicant_id: Option<Uuid>,
    pub registrant_id: Uuid,
    pub requester_relationship: String,
    pub purpose: String,
    pub needs_apostille: String,
    #[validate(length(max = TEXT_MAX))]
    pub apostille_country: String,
    pub certificate_type: String,
    pub copies: Option<i32>,
    pub delivery_method: String,
    #[validate(range(min = -999999.99, max = 999999.99))]
    pub fee_enclosed_usd: Option<f64>,
    pub id_type: String,
    pub id_unexpired: String,
    pub proof_of_relationship: String,
    pub authority_document: String,
    pub notarized_sworn_statement: String,
    pub declaration_signed: String,
    #[validate(length(max = TEXT_MAX))]
    pub application_note: String,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO united_states_birth_certificate_applications (applicant_id, registrant_id, requester_relationship, purpose, needs_apostille, apostille_country, certificate_type, copies, delivery_method, fee_enclosed_usd, id_type, id_unexpired, proof_of_relationship, authority_document, notarized_sworn_statement, declaration_signed, application_note) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17) RETURNING *",
        )
        .bind(self.applicant_id)
        .bind(self.registrant_id)
        .bind(&self.requester_relationship)
        .bind(&self.purpose)
        .bind(&self.needs_apostille)
        .bind(&self.apostille_country)
        .bind(&self.certificate_type)
        .bind(self.copies)
        .bind(&self.delivery_method)
        .bind(self.fee_enclosed_usd)
        .bind(&self.id_type)
        .bind(&self.id_unexpired)
        .bind(&self.proof_of_relationship)
        .bind(&self.authority_document)
        .bind(&self.notarized_sworn_statement)
        .bind(&self.declaration_signed)
        .bind(&self.application_note)
        .fetch_one(db)
        .await
    }

    /// Update the row with this id, if there is one.
    /// Write every column of the row. With `unchanged_since`, write only if the
    /// row has not been written since then.
    async fn update(
        &self,
        db: &PgPool,
        id: Uuid,
        unchanged_since: Option<DateTimeWithTimeZone>,
    ) -> sqlx::Result<Option<Model>> {
        sqlx::query_as(
            "UPDATE united_states_birth_certificate_applications SET applicant_id = $2, registrant_id = $3, requester_relationship = $4, purpose = $5, needs_apostille = $6, apostille_country = $7, certificate_type = $8, copies = $9, delivery_method = $10, fee_enclosed_usd = $11, id_type = $12, id_unexpired = $13, proof_of_relationship = $14, authority_document = $15, notarized_sworn_statement = $16, declaration_signed = $17, application_note = $18, updated_at = now() WHERE id = $1 AND deleted_at IS NULL AND ($19::timestamptz IS NULL OR updated_at = $19) RETURNING *",
        )
        .bind(id)
        .bind(self.applicant_id)
        .bind(self.registrant_id)
        .bind(&self.requester_relationship)
        .bind(&self.purpose)
        .bind(&self.needs_apostille)
        .bind(&self.apostille_country)
        .bind(&self.certificate_type)
        .bind(self.copies)
        .bind(&self.delivery_method)
        .bind(self.fee_enclosed_usd)
        .bind(&self.id_type)
        .bind(&self.id_unexpired)
        .bind(&self.proof_of_relationship)
        .bind(&self.authority_document)
        .bind(&self.notarized_sworn_statement)
        .bind(&self.declaration_signed)
        .bind(&self.application_note)
        .bind(unchanged_since)
        .fetch_optional(db)
        .await
    }
}

async fn load_item(ctx: &AppContext, id: Uuid) -> Result<Model> {
    let item = Model::find_by_id(&db(ctx), id).await?;
    item.ok_or_else(|| Error::NotFound)
}

#[debug_handler]
pub async fn list(
    State(ctx): State<AppContext>,
    OriginalUri(uri): OriginalUri,
) -> Result<Response> {
    let page = cursor_page(&ctx, &uri)?;
    let rows = Model::page(&db(&ctx), &page).await?;
    Ok(page.respond(rows))
}

#[debug_handler]
pub async fn add(State(ctx): State<AppContext>, Json(params): Json<Params>) -> Result<Response> {
    params.validate().map_err(|e| unprocessable(&e))?;
    let item = params.insert(&db(&ctx)).await?;
    format::json(item)
}

#[derive(Clone, Debug, Default, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct PatchParams {
    #[serde(default)]
    pub applicant_id: PatchNullable<Uuid>,
    #[serde(default)]
    pub registrant_id: PatchValue<Uuid>,
    #[serde(default)]
    pub requester_relationship: PatchValue<String>,
    #[serde(default)]
    pub purpose: PatchValue<String>,
    #[serde(default)]
    pub needs_apostille: PatchValue<String>,
    #[serde(default)]
    pub apostille_country: PatchValue<String>,
    #[serde(default)]
    pub certificate_type: PatchValue<String>,
    #[serde(default)]
    pub copies: PatchNullable<i32>,
    #[serde(default)]
    pub delivery_method: PatchValue<String>,
    #[serde(default)]
    pub fee_enclosed_usd: PatchNullable<f64>,
    #[serde(default)]
    pub id_type: PatchValue<String>,
    #[serde(default)]
    pub id_unexpired: PatchValue<String>,
    #[serde(default)]
    pub proof_of_relationship: PatchValue<String>,
    #[serde(default)]
    pub authority_document: PatchValue<String>,
    #[serde(default)]
    pub notarized_sworn_statement: PatchValue<String>,
    #[serde(default)]
    pub declaration_signed: PatchValue<String>,
    #[serde(default)]
    pub application_note: PatchValue<String>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            applicant_id: self.applicant_id.apply(current.applicant_id),
            registrant_id: self.registrant_id.apply(current.registrant_id),
            requester_relationship: self.requester_relationship.apply(current.requester_relationship),
            purpose: self.purpose.apply(current.purpose),
            needs_apostille: self.needs_apostille.apply(current.needs_apostille),
            apostille_country: self.apostille_country.apply(current.apostille_country),
            certificate_type: self.certificate_type.apply(current.certificate_type),
            copies: self.copies.apply(current.copies),
            delivery_method: self.delivery_method.apply(current.delivery_method),
            fee_enclosed_usd: self.fee_enclosed_usd.apply(current.fee_enclosed_usd),
            id_type: self.id_type.apply(current.id_type),
            id_unexpired: self.id_unexpired.apply(current.id_unexpired),
            proof_of_relationship: self.proof_of_relationship.apply(current.proof_of_relationship),
            authority_document: self.authority_document.apply(current.authority_document),
            notarized_sworn_statement: self.notarized_sworn_statement.apply(current.notarized_sworn_statement),
            declaration_signed: self.declaration_signed.apply(current.declaration_signed),
            application_note: self.application_note.apply(current.application_note),
        }
    }
}

#[debug_handler]
pub async fn merge_patch(
    Path(id): Path<Uuid>,
    State(ctx): State<AppContext>,
    Json(patch): Json<PatchParams>,
) -> Result<Response> {
    // Write only over the row that was read. If another write got there first,
    // read again and reapply, so that concurrent patches do not undo each other.
    for _ in 0..PATCH_ATTEMPTS {
        let existing = load_item(&ctx, id).await?;
        let read_at = existing.updated_at;
        let merged = patch.clone().apply_to(existing);
        merged.validate().map_err(|e| unprocessable(&e))?;
        if let Some(item) = merged.update(&db(&ctx), id, Some(read_at)).await? {
            return format::json(item);
        }
    }
    Err(concurrent_write())
}

#[debug_handler]
pub async fn update(
    Path(id): Path<Uuid>,
    State(ctx): State<AppContext>,
    Json(params): Json<Params>,
) -> Result<Response> {
    params.validate().map_err(|e| unprocessable(&e))?;
    let item = params.update(&db(&ctx), id, None).await?.ok_or(Error::NotFound)?;
    format::json(item)
}

#[debug_handler]
pub async fn remove(Path(id): Path<Uuid>, State(ctx): State<AppContext>) -> Result<Response> {
    load_item(&ctx, id).await?;
    Model::delete(&db(&ctx), id).await?;
    format::empty()
}

#[debug_handler]
pub async fn get_one(Path(id): Path<Uuid>, State(ctx): State<AppContext>) -> Result<Response> {
    format::json(load_item(&ctx, id).await?)
}

pub fn routes() -> Routes {
    Routes::new()
        .prefix("api/united-states-birth-certificate-application/united_states_birth_certificate_applications/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
