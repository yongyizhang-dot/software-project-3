package com.ad.scale.service;

import com.ad.scale.model.FormSchema;
import com.ad.scale.repository.FormSchemaRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Optional;

@Service
public class FormSchemaService {
    @Autowired
    private FormSchemaRepository formSchemaRepository;

    public List<FormSchema> getAllSchemas() {
        return formSchemaRepository.findAllActive();
    }

    public Optional<FormSchema> getSchemaByCode(String code) {
        return formSchemaRepository.findByScaleCode(code);
    }

    public FormSchema createSchema(FormSchema schema) {
        schema.setDeleted(0);
        return formSchemaRepository.save(schema);
    }

    public FormSchema updateSchema(Long id, FormSchema updated) {
        FormSchema existing = formSchemaRepository.findById(id).orElse(null);
        if (existing == null) return null;
        existing.setScaleName(updated.getScaleName());
        existing.setConfigJson(updated.getConfigJson());
        existing.setScoringRules(updated.getScoringRules());
        existing.setScoringVersion(updated.getScoringVersion());
        existing.setDescription(updated.getDescription());
        return formSchemaRepository.save(existing);
    }
}
