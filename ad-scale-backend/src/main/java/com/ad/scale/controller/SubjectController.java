package com.ad.scale.controller;

import com.ad.scale.model.Subject;
import com.ad.scale.service.SubjectService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/subjects")
public class SubjectController {
    @Autowired
    private SubjectService subjectService;

    /** GET /api/subjects?hospitalId=1 */
    @GetMapping
    public List<Subject> getAll(@RequestParam(required = false) Long hospitalId) {
        return subjectService.getAllSubjects(hospitalId);
    }

    /** GET /api/subjects/{uuid} */
    @GetMapping("/{uuid}")
    public ResponseEntity<Subject> getById(@PathVariable String uuid) {
        Subject s = subjectService.getSubjectByUuid(uuid);
        return s != null ? ResponseEntity.ok(s) : ResponseEntity.notFound().build();
    }

    /** POST /api/subjects */
    @PostMapping
    public Subject create(@RequestBody Subject subject) {
        // UUID由前端生成，后端直接保存
        return subjectService.createSubject(subject);
    }

    /** PUT /api/subjects/{uuid} */
    @PutMapping("/{uuid}")
    public ResponseEntity<Subject> update(@PathVariable String uuid, @RequestBody Subject subject) {
        Subject updated = subjectService.updateSubject(uuid, subject);
        return updated != null ? ResponseEntity.ok(updated) : ResponseEntity.notFound().build();
    }
}
