// k6 run -e BASE_URL=https://votre-site load/recettes.js
import http from "k6/http";
import { check, sleep } from "k6";
export const options = {
  stages: [{ duration: "30s", target: 10 }, { duration: "1m", target: 10 }, { duration: "15s", target: 0 }],
  thresholds: { http_req_failed: ["rate<0.01"], http_req_duration: ["p(95)<3000"] },
};
export default function () {
  for (const path of ["/", "/recettes", "/api/health"]) check(http.get(__ENV.BASE_URL + path), { "statut 200": (r) => r.status === 200 });
  sleep(1);
}
