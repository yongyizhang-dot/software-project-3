package com.ad.scale.controller;

import com.ad.scale.model.FormSchema;
import com.ad.scale.service.FormSchemaService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Optional;

/**
 * 量表配置管理接口 - 核心创新：配置驱动
 */
@RestController
@RequestMapping("/api/form-schemas")
public class FormSchemaController {
    @Autowired
    private FormSchemaService formSchemaService;

    /** GET /api/form-schemas - 获取所有量表配置列表 */
    @GetMapping
    public List<FormSchema> getAll() {
        return formSchemaService.getAllSchemas();
    }

    /** GET /api/form-schemas/code/MMSE - 按编码获取完整配置（含config_json） */
    @GetMapping("/code/{code}")
    public ResponseEntity<FormSchema> getByCode(@PathVariable String code) {
        Optional<FormSchema> schema = formSchemaService.getSchemaByCode(code);
        return schema.map(ResponseEntity::ok).orElseGet(() -> ResponseEntity.notFound().build());
    }

    /** POST /api/form-schemas - 新增量表配置 */
    @PostMapping
    public FormSchema create(@RequestBody FormSchema schema) {
        return formSchemaService.createSchema(schema);
    }

    /** PUT /api/form-schemas/{id} - 更新量表配置 */
    @PutMapping("/{id}")
    public ResponseEntity<FormSchema> update(@PathVariable Long id, @RequestBody FormSchema schema) {
        FormSchema updated = formSchemaService.updateSchema(id, schema);
        return updated != null ? ResponseEntity.ok(updated) : ResponseEntity.notFound().build();
    }
}
