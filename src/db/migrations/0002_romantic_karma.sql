UPDATE "assessment_sessions"
SET
  "work_values_json" = COALESCE(
    "work_values_json",
    CASE
      WHEN "values_wam_json"->'answers'->'workValues' IS NOT NULL THEN
        jsonb_build_object(
          'answers', "values_wam_json"->'answers'->'workValues',
          'item_durations_ms', COALESCE("values_wam_json"->'item_durations_ms', '[]'::jsonb),
          'quality_flags', COALESCE("values_wam_json"->'quality_flags', '[]'::jsonb),
          'acknowledge_low_confidence', COALESCE("values_wam_json"->'acknowledge_low_confidence', 'false'::jsonb),
          'updated_at', COALESCE("values_wam_json"->'updated_at', to_jsonb("updated_at"))
        )
      ELSE NULL
    END
  ),
  "wam_json" = COALESCE(
    "wam_json",
    CASE
      WHEN "values_wam_json"->'answers'->'wamWeights' IS NOT NULL THEN
        jsonb_build_object(
          'answers', jsonb_build_object('wamWeights', "values_wam_json"->'answers'->'wamWeights'),
          'item_durations_ms', COALESCE("values_wam_json"->'item_durations_ms', '[]'::jsonb),
          'quality_flags', COALESCE("values_wam_json"->'quality_flags', '[]'::jsonb),
          'acknowledge_low_confidence', COALESCE("values_wam_json"->'acknowledge_low_confidence', 'false'::jsonb),
          'updated_at', COALESCE("values_wam_json"->'updated_at', to_jsonb("updated_at"))
        )
      ELSE NULL
    END
  )
WHERE "values_wam_json" IS NOT NULL;--> statement-breakpoint
ALTER TABLE "assessment_sessions" DROP COLUMN "values_wam_json";
