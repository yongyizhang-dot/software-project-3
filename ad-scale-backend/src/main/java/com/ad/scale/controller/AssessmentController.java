package com.ad.scale.controller;

import com.ad.scale.model.AssessmentRecord;
import com.ad.scale.service.AssessmentService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/assessments")
public class AssessmentController {
    @Autowired
    private AssessmentService assessmentService;

    /** GET /api/assessments?hospitalId=1 */
    @GetMapping
    public List<AssessmentRecord> getAll(@RequestParam(required = false) Long hospitalId) {
        return assessmentService.getAllAssessments(hospitalId);
    }

    /** GET /api/assessments?subjectUuid=xxx */
    @GetMapping("/by-subject")
    public List<AssessmentRecord> getBySubject(@RequestParam String subjectUuid) {
        return assessmentService.getAssessmentsBySubject(subjectUuid);
    }

    /** POST /api/assessments */
    @PostMapping
    public AssessmentRecord create(@RequestBody AssessmentRecord record) {
        return assessmentService.createAssessment(record);
    }
}
