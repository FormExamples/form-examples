#![allow(clippy::missing_errors_doc)]
#![allow(clippy::unnecessary_struct_initialization)]
#![allow(clippy::unused_async)]
use crate::support::patch::{PATCH_ATTEMPTS, concurrent_write};
use crate::support::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::casualty_card_clinical_examinations::Model;
use crate::support::validation::{TEXT_MAX, unprocessable};

#[derive(Clone, Debug, Serialize, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct Params {
    pub casualty_card_id: Uuid,
    #[validate(length(max = TEXT_MAX))]
    pub general_appearance: String,
    #[validate(length(max = TEXT_MAX))]
    pub head_and_face: String,
    #[validate(length(max = TEXT_MAX))]
    pub neck: String,
    #[validate(length(max = TEXT_MAX))]
    pub chest_cardiovascular: String,
    #[validate(length(max = TEXT_MAX))]
    pub chest_respiratory: String,
    #[validate(length(max = TEXT_MAX))]
    pub abdomen: String,
    #[validate(length(max = TEXT_MAX))]
    pub pelvis: String,
    #[validate(length(max = TEXT_MAX))]
    pub musculoskeletal_limbs: String,
    #[validate(length(max = TEXT_MAX))]
    pub neurological: String,
    #[validate(length(max = TEXT_MAX))]
    pub skin: String,
    #[validate(length(max = TEXT_MAX))]
    pub mental_state: String,
    #[validate(length(max = TEXT_MAX))]
    pub body_diagram_notes: String,
}

impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as(
            "INSERT INTO casualty_card_clinical_examinations (casualty_card_id, \
            general_appearance, head_and_face, neck, chest_cardiovascular, \
            chest_respiratory, abdomen, pelvis, musculoskeletal_limbs, neurological, \
            skin, mental_state, body_diagram_notes) VALUES ($1, $2, $3, $4, $5, $6, $7, \
            $8, $9, $10, $11, $12, $13) RETURNING *",
        )
        .bind(self.casualty_card_id)
        .bind(&self.general_appearance)
        .bind(&self.head_and_face)
        .bind(&self.neck)
        .bind(&self.chest_cardiovascular)
        .bind(&self.chest_respiratory)
        .bind(&self.abdomen)
        .bind(&self.pelvis)
        .bind(&self.musculoskeletal_limbs)
        .bind(&self.neurological)
        .bind(&self.skin)
        .bind(&self.mental_state)
        .bind(&self.body_diagram_notes)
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
            "UPDATE casualty_card_clinical_examinations SET casualty_card_id = $2, \
            general_appearance = $3, head_and_face = $4, neck = $5, chest_cardiovascular \
            = $6, chest_respiratory = $7, abdomen = $8, pelvis = $9, \
            musculoskeletal_limbs = $10, neurological = $11, skin = $12, mental_state = \
            $13, body_diagram_notes = $14, updated_at = now() WHERE id = $1 AND \
            deleted_at IS NULL AND ($15::timestamptz IS NULL OR updated_at = $15) RETURNING *",
        )
        .bind(id)
        .bind(self.casualty_card_id)
        .bind(&self.general_appearance)
        .bind(&self.head_and_face)
        .bind(&self.neck)
        .bind(&self.chest_cardiovascular)
        .bind(&self.chest_respiratory)
        .bind(&self.abdomen)
        .bind(&self.pelvis)
        .bind(&self.musculoskeletal_limbs)
        .bind(&self.neurological)
        .bind(&self.skin)
        .bind(&self.mental_state)
        .bind(&self.body_diagram_notes)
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
    pub casualty_card_id: PatchValue<Uuid>,
    #[serde(default)]
    pub general_appearance: PatchValue<String>,
    #[serde(default)]
    pub head_and_face: PatchValue<String>,
    #[serde(default)]
    pub neck: PatchValue<String>,
    #[serde(default)]
    pub chest_cardiovascular: PatchValue<String>,
    #[serde(default)]
    pub chest_respiratory: PatchValue<String>,
    #[serde(default)]
    pub abdomen: PatchValue<String>,
    #[serde(default)]
    pub pelvis: PatchValue<String>,
    #[serde(default)]
    pub musculoskeletal_limbs: PatchValue<String>,
    #[serde(default)]
    pub neurological: PatchValue<String>,
    #[serde(default)]
    pub skin: PatchValue<String>,
    #[serde(default)]
    pub mental_state: PatchValue<String>,
    #[serde(default)]
    pub body_diagram_notes: PatchValue<String>,
}

impl PatchParams {
    fn apply_to(self, current: Model) -> Params {
        Params {
            casualty_card_id: self.casualty_card_id.apply(current.casualty_card_id),
            general_appearance: self.general_appearance.apply(current.general_appearance),
            head_and_face: self.head_and_face.apply(current.head_and_face),
            neck: self.neck.apply(current.neck),
            chest_cardiovascular: self.chest_cardiovascular.apply(current.chest_cardiovascular),
            chest_respiratory: self.chest_respiratory.apply(current.chest_respiratory),
            abdomen: self.abdomen.apply(current.abdomen),
            pelvis: self.pelvis.apply(current.pelvis),
            musculoskeletal_limbs: self.musculoskeletal_limbs.apply(current.musculoskeletal_limbs),
            neurological: self.neurological.apply(current.neurological),
            skin: self.skin.apply(current.skin),
            mental_state: self.mental_state.apply(current.mental_state),
            body_diagram_notes: self.body_diagram_notes.apply(current.body_diagram_notes),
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
        .prefix("api/casualty-card-form/casualty_card_clinical_examinations/")
        .add("/", get(list))
        .add("/", post(add))
        .add("{id}", get(get_one))
        .add("{id}", delete(remove))
        .add("{id}", put(update))
        .add("{id}", patch(merge_patch))
}
