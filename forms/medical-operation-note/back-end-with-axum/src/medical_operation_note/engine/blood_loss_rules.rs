//! Blood-loss and transfusion rules.

use super::types::{BloodLossBand, CompositeRisk, FiredRule, OperationNote};

/// Blood-loss band for a volume in mL; not recorded when there is no volume.
#[must_use]
pub fn classify_blood_loss(ml: Option<i32>) -> BloodLossBand {
    match ml {
        None => BloodLossBand::NotRecorded,
        Some(..=100) => BloodLossBand::Minimal,
        Some(..=500) => BloodLossBand::Mild,
        Some(..=1500) => BloodLossBand::Moderate,
        Some(..=3000) => BloodLossBand::Severe,
        Some(_) => BloodLossBand::Massive,
    }
}

/// Units of any blood product given, or blood recorded in the anaesthetic fluids.
#[must_use]
pub fn was_transfused(note: &OperationNote) -> bool {
    let s = &note.safety;
    [
        s.transfusion_prbc_units,
        s.transfusion_ffp_units,
        s.transfusion_platelets_units,
        s.transfusion_cryo_units,
        note.anaesthesia.blood_ml,
    ]
    .iter()
    .any(|n| n.unwrap_or(0) > 0)
}

/// Four or more red cell units, or the massive haemorrhage protocol.
#[must_use]
pub fn is_massive_transfusion(note: &OperationNote) -> bool {
    note.safety.transfusion_prbc_units.unwrap_or(0) >= 4
        || note.safety.massive_haemorrhage_protocol_activated == "yes"
}

/// Blood loss over 500 mL, and any transfusion.
#[must_use]
pub fn apply(note: &OperationNote) -> Vec<FiredRule> {
    let mut fired = Vec::new();
    let band = classify_blood_loss(note.safety.estimated_blood_loss_ml);
    let risk = match band {
        BloodLossBand::NotRecorded | BloodLossBand::Minimal | BloodLossBand::Mild => {
            CompositeRisk::Routine
        }
        BloodLossBand::Moderate => CompositeRisk::Complicated,
        BloodLossBand::Severe => CompositeRisk::HighRisk,
        BloodLossBand::Massive => CompositeRisk::Critical,
    };
    if risk > CompositeRisk::Routine {
        let ml = note.safety.estimated_blood_loss_ml.unwrap_or(0);
        let band = band.as_str();
        fired.push(FiredRule {
            rule_id: format!("R-EBL-{band}"),
            instrument: "blood-loss".into(),
            grade: band.into(),
            band: risk,
            category: "haemorrhage".into(),
            description: format!("Estimated blood loss {ml} mL ({band})"),
        });
    }

    let mut transfusion = |grade: &str, description: String| {
        fired.push(FiredRule {
            rule_id: format!("R-TRANSFUSION-{grade}"),
            instrument: "transfusion".into(),
            grade: grade.into(),
            band: CompositeRisk::HighRisk,
            category: "transfusion".into(),
            description,
        });
    };
    if is_massive_transfusion(note) {
        transfusion(
            "massive",
            if note.safety.massive_haemorrhage_protocol_activated == "yes" {
                "Massive haemorrhage protocol activated".into()
            } else {
                let units = note.safety.transfusion_prbc_units.unwrap_or(0);
                format!("{units} units of red cells transfused (4 or more)")
            },
        );
    } else if was_transfused(note) {
        transfusion("required", "Blood products transfused".into());
    }
    fired
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn band_boundaries() {
        for (ml, band) in [
            (None, BloodLossBand::NotRecorded),
            (Some(0), BloodLossBand::Minimal),
            (Some(100), BloodLossBand::Minimal),
            (Some(101), BloodLossBand::Mild),
            (Some(500), BloodLossBand::Mild),
            (Some(501), BloodLossBand::Moderate),
            (Some(1500), BloodLossBand::Moderate),
            (Some(1501), BloodLossBand::Severe),
            (Some(3000), BloodLossBand::Severe),
            (Some(3001), BloodLossBand::Massive),
        ] {
            assert_eq!(classify_blood_loss(ml), band, "{ml:?}");
        }
    }

    #[test]
    fn any_product_is_high_risk_and_four_red_cell_units_are_massive() {
        let mut note = OperationNote::default();
        note.safety.transfusion_ffp_units = Some(1);
        assert_eq!(apply(&note)[0].rule_id, "R-TRANSFUSION-required");
        note.safety.transfusion_prbc_units = Some(4);
        assert_eq!(apply(&note)[0].rule_id, "R-TRANSFUSION-massive");
        assert_eq!(apply(&note)[0].band, CompositeRisk::HighRisk);
    }
}
