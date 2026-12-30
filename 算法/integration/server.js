// 计分服务 HTTP 包装器（算法侧实现；供 后端 ScoringClient 调用）
// 启动：cd 算法 && node integration/server.js   （默认端口 3001，可用环境变量 PORT 覆盖）
// 端点：GET /api/forms、GET /api/forms/:formId、POST /api/score、POST /api/score-case、GET /api/health
import http from "node:http";
import { pathToFileURL } from "node:url";
import { createScoring, toScoreRow } from "./index.js";

const scoring = createScoring();

function send(res, status, obj) {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(obj));
}

function readBody(req) {
  return new Promise(function (resolve, reject) {
    let body = "";
    req.on("data", function (c) { body += c; });
    req.on("end", function () { try { resolve(body ? JSON.parse(body) : {}); } catch (e) { reject(e); } });
    req.on("error", reject);
  });
}

export function createServer() {
  return http.createServer(async function (req, res) {
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type");
    if (req.method === "OPTIONS") { res.writeHead(204); res.end(); return; }

    const path = new URL(req.url, "http://localhost").pathname;
    try {
      if (req.method === "GET" && path === "/api/health") { send(res, 200, { ok: true, forms: scoring.listForms().length }); return; }
      if (req.method === "GET" && path === "/api/forms") { send(res, 200, scoring.listForms()); return; }
      if (req.method === "GET" && path.startsWith("/api/forms/")) {
        const formId = decodeURIComponent(path.split("/")[3] || "");
        try { send(res, 200, scoring.getSchema(formId)); }
        catch (e) { send(res, 404, { error: e.message }); }
        return;
      }
      if (req.method === "POST" && path === "/api/score") {
        const body = await readBody(req);
        const { formId, response, subject } = body;
        const check = scoring.checkResponse(formId, response);
        if (!check.ok) { send(res, 400, { error: "Validation failed", missing: check.missing, invalid_na: check.invalid_na }); return; }
        const score = scoring.score(formId, response, subject || {});
        send(res, 200, toScoreRow(score, subject && subject.uuid ? subject.uuid : null));
        return;
      }
      if (req.method === "POST" && path === "/api/score-case") {
        const body = await readBody(req);
        const { formId, responses, subject } = body;
        const score = scoring.scoreCase(formId, responses, subject || {});
        send(res, 200, toScoreRow(score, subject && subject.uuid ? subject.uuid : null));
        return;
      }
      send(res, 404, { error: "Not found" });
    } catch (e) {
      send(res, 500, { error: e.message });
    }
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const port = Number(process.env.PORT || 3001);
  const server = createServer();
  server.listen(port, function () {
    console.log("计分服务已启动: http://localhost:" + port);
    console.log("  GET  /api/forms          - 列出所有量表");
    console.log("  GET  /api/forms/:formId  - 获取量表配置");
    console.log("  POST /api/score          - 单卷计分 {formId, response, subject}");
    console.log("  POST /api/score-case     - CDR 三卷计分 {formId, responses, subject}");
  });
}
