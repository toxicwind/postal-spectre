/**
 * @file pipeline.mjs
 * @package @sovereign/postal-spectre
 * 
 * Unified PostalSpectre Pipeline Orchestrator.
 */

import { DirectMailParser } from "./postal-indicium.mjs";
import { SyntheticCampaignArtifactDetector } from "./synthetic-detector.mjs";
import { EntityGraph } from "./entity-graph.mjs";
import { SemanticContradictionEngine } from "./contradiction-engine.mjs";
import { DemographicProfiler, VoterRecord } from "./demographic-profiler.mjs";

export class PostalSpectrePipeline {
  constructor() {
    this.mailParser = DirectMailParser;
    this.syntheticDetector = new SyntheticCampaignArtifactDetector();
    this.entityGraph = new EntityGraph();
    this.contradictionEngine = new SemanticContradictionEngine();
    this.demographicProfiler = new DemographicProfiler();
  }

  /**
   * Run full forensic audit on physical mailer OCR input and context.
   */
  auditMailer({
    rawOcrText,
    textSegments = [],
    voterRecord = null,
    mailBatch = [],
    artifactId = "POSTAL_SPECTRE_ARTIFACT_01",
    declaredEra = "1950s_vintage_print",
    ocrConfidences = null,
    skinMetrics = null,
    halftoneMetrics = null,
  }) {
    const dossier = this.mailParser.ingestMailer(rawOcrText);

    const syntheticReport = this.syntheticDetector.analyzeAdPanel({
      artifactId,
      textSegments: textSegments.length > 0 ? textSegments : [rawOcrText],
      declaredEra,
      ocrConfidences,
      skinMetrics,
      halftoneMetrics,
    });

    let targetingScorecard = null;
    if (voterRecord) {
      const v = voterRecord instanceof VoterRecord ? voterRecord : new VoterRecord(voterRecord);
      targetingScorecard = this.demographicProfiler.scoreVoter(v);
    }

    const { contradictions, metrics } = this.contradictionEngine.analyzeBatch(mailBatch);

    return {
      dossier: dossier.toJSON(),
      syntheticReport,
      targetingScorecard: targetingScorecard ? targetingScorecard.toJSON() : null,
      depletionMetrics: metrics,
      contradictions,
      timestamp: new Date().toISOString(),
    };
  }
}
