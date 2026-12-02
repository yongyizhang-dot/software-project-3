package com.ad.scale.model;

public class FormSchema extends BaseEntity {
    private Long id;
    private String scaleCode;
    private String scaleName;
    private String configJson;
    private String scoringRules;
    private String scoringVersion;
    private String description;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getScaleCode() { return scaleCode; }
    public void setScaleCode(String scaleCode) { this.scaleCode = scaleCode; }
    public String getScaleName() { return scaleName; }
    public void setScaleName(String scaleName) { this.scaleName = scaleName; }
    public String getConfigJson() { return configJson; }
    public void setConfigJson(String configJson) { this.configJson = configJson; }
    public String getScoringRules() { return scoringRules; }
    public void setScoringRules(String scoringRules) { this.scoringRules = scoringRules; }
    public String getScoringVersion() { return scoringVersion; }
    public void setScoringVersion(String scoringVersion) { this.scoringVersion = scoringVersion; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
}
