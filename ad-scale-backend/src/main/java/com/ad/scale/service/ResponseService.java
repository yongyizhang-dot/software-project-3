package com.ad.scale.service;

import com.ad.scale.model.Response;
import com.ad.scale.repository.ResponseRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Optional;

@Service
public class ResponseService {
    @Autowired
    private ResponseRepository responseRepository;

    public List<Response> getResponsesByAssessment(String assessmentUuid) {
        return responseRepository.findByAssessmentRecordUuid(assessmentUuid);
    }

    public Optional<Response> getResponseByUuid(String uuid) {
        return responseRepository.findByUuidAndNotDeleted(uuid);
    }

    /**
     * 新增答卷 - 支持幂等：按uuid判重，已存在则更新
     */
    public Response createOrUpdateResponse(Response response) {
        // 先检查是否已存在（幂等）
        Optional<Response> existing = responseRepository.findByUuidAndNotDeleted(response.getUuid());
        if (existing.isPresent()) {
            Response update = existing.get();
            update.setResponses(response.getResponses());
            update.setSubmitTime(response.getSubmitTime());
            return responseRepository.save(update);
        }
        response.setDeleted(0);
        return responseRepository.save(response);
    }
}
