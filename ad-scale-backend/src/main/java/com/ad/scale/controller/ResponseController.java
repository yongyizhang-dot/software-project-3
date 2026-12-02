package com.ad.scale.controller;

import com.ad.scale.model.Response;
import com.ad.scale.service.ResponseService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Optional;

/**
 * 答卷管理接口 - 支持幂等（按client_uuid判重）
 */
@RestController
@RequestMapping("/api/responses")
public class ResponseController {
    @Autowired
    private ResponseService responseService;

    /** GET /api/responses?assessmentUuid=xxx */
    @GetMapping
    public List<Response> getByAssessment(@RequestParam String assessmentUuid) {
        return responseService.getResponsesByAssessment(assessmentUuid);
    }

    /** GET /api/responses/{uuid} */
    @GetMapping("/{uuid}")
    public ResponseEntity<Response> getById(@PathVariable String uuid) {
        Optional<Response> r = responseService.getResponseByUuid(uuid);
        return r.map(ResponseEntity::ok).orElseGet(() -> ResponseEntity.notFound().build());
    }

    /** POST /api/responses - 新增或更新答卷（幂等：按uuid判重） */
    @PostMapping
    public Response createOrUpdate(@RequestBody Response response) {
        return responseService.createOrUpdateResponse(response);
    }
}
