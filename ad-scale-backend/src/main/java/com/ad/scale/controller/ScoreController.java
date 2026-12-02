package com.ad.scale.controller;

import com.ad.scale.model.Score;
import com.ad.scale.service.ScoreService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

/**
 * 计分结果管理接口
 */
@RestController
@RequestMapping("/api/scores")
public class ScoreController {
    @Autowired
    private ScoreService scoreService;

    /** GET /api/scores - 获取所有计分结果 */
    @GetMapping
    public List<Score> getAll() {
        return scoreService.getAllScores();
    }

    /** GET /api/scores/response/{responseUuid} */
    @GetMapping("/response/{responseUuid}")
    public ResponseEntity<Score> getByResponse(@PathVariable String responseUuid) {
        Optional<Score> s = scoreService.getScoreByResponseUuid(responseUuid);
        return s.map(ResponseEntity::ok).orElseGet(() -> ResponseEntity.notFound().build());
    }

    /** POST /api/scores - 创建计分结果 */
    @PostMapping
    public Score create(@RequestBody Score score) {
        return scoreService.createScore(score);
    }

    /** POST /api/scores/calculate/{responseUuid} - 自动算分 */
    @PostMapping("/calculate/{responseUuid}")
    public ResponseEntity<Score> calculate(
            @PathVariable String responseUuid,
            @RequestBody(required = false) java.util.Map<String, String> params) {
        String configJson = params != null ? params.get("configJson") : null;
        String scoringRules = params != null ? params.get("scoringRules") : null;
        Score score = scoreService.calculateScore(responseUuid, configJson, scoringRules);
        return ResponseEntity.ok(score);
    }
}
