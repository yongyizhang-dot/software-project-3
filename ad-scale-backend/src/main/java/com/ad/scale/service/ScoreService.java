package com.ad.scale.service;

import com.ad.scale.model.Score;
import com.ad.scale.repository.ScoreRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
public class ScoreService {
    @Autowired
    private ScoreRepository scoreRepository;

    public List<Score> getAllScores() {
        return scoreRepository.findAllActive();
    }

    public Optional<Score> getScoreByResponseUuid(String responseUuid) {
        return scoreRepository.findByResponseUuid(responseUuid);
    }

    /**
     * 创建计分结果
     */
    public Score createScore(Score score) {
        score.setDeleted(0);
        return scoreRepository.save(score);
    }

    /**
     * 根据答卷UUID自动算分（占位实现）
     * TODO: 实际算分逻辑需等待算法成员提供各量表的具体规则
     */
    public Score calculateScore(String responseUuid, String configJson, String scoringRules) {
        // 临时占位：解析config_json和scoring_rules进行自动计算
        Score score = new Score();
        score.setUuid(java.util.UUID.randomUUID().toString());
        score.setResponseUuid(responseUuid);
        score.setTotalScore(new BigDecimal("0"));
        score.setResultLevel("待评估");
        score.setItemScores("{}");
        score.setScoringVersion("v1.0");
        score.setCalculateTime(LocalDateTime.now());
        return scoreRepository.save(score);
    }
}
