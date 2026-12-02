package com.ad.scale.model;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public class Score extends BaseEntity {
    private String uuid;
    private String responseUuid;
    private BigDecimal totalScore;
    private String resultLevel;
    private String itemScores; // JSON: 条目分明细
    private String scoringVersion;
    private LocalDateTime calculateTime;

    public String getUuid() { return uuid; }
    public void setUuid(String uuid) { this.uuid = uuid; }
    public String getResponseUuid() { return responseUuid; }
    public void setResponseUuid(String responseUuid) { this.responseUuid = responseUuid; }
    public BigDecimal getTotalScore() { return totalScore; }
    public void setTotalScore(BigDecimal totalScore) { this.totalScore = totalScore; }
    public String getResultLevel() { return resultLevel; }
    public void setResultLevel(String resultLevel) { this.resultLevel = resultLevel; }
    public String getItemScores() { return itemScores; }
    public void setItemScores(String itemScores) { this.itemScores = itemScores; }
    public String getScoringVersion() { return scoringVersion; }
    public void setScoringVersion(String scoringVersion) { this.scoringVersion = scoringVersion; }
    public LocalDateTime getCalculateTime() { return calculateTime; }
    public void setCalculateTime(LocalDateTime calculateTime) { this.calculateTime = calculateTime; }
}
