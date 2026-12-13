globalThis.__nitro_main__ = import.meta.url;
import "./_libs/unenv.mjs";

import { H as HTTPError, d as defineLazyEventHandler, a as H3Core } from "./_libs/h3.mjs";
import { H as HookableCore } from "./_libs/hookable.mjs";

import { a as FastResponse } from "./_libs/srvx.mjs";


import "./_libs/rou3.mjs";





function lazyService(loader) {
  let promise, mod;
  return {
    fetch(req) {
      if (mod) {
        return mod.fetch(req);
      }
      if (!promise) {
        promise = loader().then((_mod) => mod = _mod.default || _mod);
      }
      return promise.then((mod2) => mod2.fetch(req));
    }
  };
}
const services = {
  ["ssr"]: lazyService(() => import("./_ssr/index.mjs"))
};
globalThis.__nitro_vite_envs__ = services;
const assets = {
  "/celestial-gate.svg": {
    "type": "image/svg+xml",
    "etag": '"69491-4GEaRq5ZUoUfz7qNckQAv0DGpss"',
    "mtime": "2026-06-17T19:16:23.460Z",
    "size": 431249,
    "path": "../client/celestial-gate.svg"
  },
  "/door-05-celestial-gate.html": {
    "type": "text/html; charset=utf-8",
    "etag": '"6969c-7+uZ2zK7biFCuz/pDd1P1wSl+5Q"',
    "mtime": "2026-06-17T19:09:05.632Z",
    "size": 431772,
    "path": "../client/door-05-celestial-gate.html"
  },
  "/assets/styles-06KE3Xqx.css": {
    "type": "text/css; charset=utf-8",
    "etag": '"1530a-40FOPHV0isLTGPRJFu72jCD99/Q"',
    "mtime": "2026-12-13T21:07:49.858Z",
    "size": 86794,
    "path": "../client/assets/styles-06KE3Xqx.css"
  },
  "/assets/index-D_VXhPHX.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"61c76-lEFWNqsGHZREIbeWWLD546NQ6Ts"',
    "mtime": "2026-12-13T21:07:49.858Z",
    "size": 400502,
    "path": "../client/assets/index-D_VXhPHX.js"
  },
  "/assets/index-BpFqFaDG.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": '"54665-apL7KTPU7hsa7mtJN8TtGNSQBgY"',
    "mtime": "2026-12-13T21:07:49.860Z",
    "size": 345701,
    "path": "../client/assets/index-BpFqFaDG.js"
  },
  "/Reports/mobile-banking-application-report.pdf": {
    "type": "application/pdf",
    "etag": '"6b89e-BptkHy7LuX9ohVo8MywswGkzm1Y"',
    "mtime": "2026-07-08T00:39:53.138Z",
    "size": 440478,
    "path": "../client/Reports/mobile-banking-application-report.pdf"
  },
  "/Reports/webapp-security-pta.pdf": {
    "type": "application/pdf",
    "etag": '"13390-TxrlKAaKsvqIdKL5N6V9t/I5wrQ"',
    "mtime": "2026-07-08T00:10:03.058Z",
    "size": 78736,
    "path": "../client/Reports/webapp-security-pta.pdf"
  },
  "/Dari_Parruca_CV.pdf": {
    "type": "application/pdf",
    "etag": '"9d449-YyJp6zZ1TsjF1TkcS6Z8TYPg0bI"',
    "mtime": "2026-09-28T00:47:32.470Z",
    "size": 644169,
    "path": "../client/Dari_Parruca_CV.pdf"
  },
  "/Reports/LAB4B_Parruca_Bila.pdf": {
    "type": "application/pdf",
    "etag": '"f4cce-OouTSFFmG9vk9Yd9y9yjacKKFLM"',
    "mtime": "2026-06-11T01:03:43.252Z",
    "size": 1002702,
    "path": "../client/Reports/LAB4B_Parruca_Bila.pdf"
  },
  "/Reports/LAB4A_Parruca_Bila.pdf": {
    "type": "application/pdf",
    "etag": '"10dcee-osBMs6IysiwbNbXo9BdvNTUWeKs"',
    "mtime": "2026-07-08T00:50:12.853Z",
    "size": 1105134,
    "path": "../client/Reports/LAB4A_Parruca_Bila.pdf"
  },
  "/choir.mp3": {
    "type": "audio/mpeg",
    "etag": '"1ad634-lfkCeZQs10WNwvZcMoRjsvxtjN4"',
    "mtime": "2026-06-13T11:38:21.282Z",
    "size": 1758772,
    "path": "../client/choir.mp3"
  },
  "/Reports/secure-networks-basic-lan-switch-sec.pdf": {
    "type": "application/pdf",
    "etag": '"16183f-bUg3RXCsA6XFYQdAowtt5NPH6lY"',
    "mtime": "2026-07-08T00:43:36.175Z",
    "size": 1447999,
    "path": "../client/Reports/secure-networks-basic-lan-switch-sec.pdf"
  },
  "/Reports/network-segmentation.pdf": {
    "type": "application/pdf",
    "etag": '"26b433-ubVsOMsqNG3A6LsrwbzSB0MSF7Q"',
    "mtime": "2025-11-19T01:13:31.228Z",
    "size": 2536499,
    "path": "../client/Reports/network-segmentation.pdf"
  },
  "/Reports/LAB1_Bila_Parruca.pdf": {
    "type": "application/pdf",
    "etag": '"2a4a09-s5LlQswyHdbgHIyQn5CShaATWkM"',
    "mtime": "2026-07-08T00:49:29.220Z",
    "size": 2771465,
    "path": "../client/Reports/LAB1_Bila_Parruca.pdf"
  },
  "/Reports/Lab2_Bila_Parruca.pdf": {
    "type": "application/pdf",
    "etag": '"48c16a-9IsjADgT9xi8yARf73M3FCi7fzw"',
    "mtime": "2026-07-08T00:49:56.102Z",
    "size": 4768106,
    "path": "../client/Reports/Lab2_Bila_Parruca.pdf"
  },
  "/Reports/webapp-security-report.pdf": {
    "type": "application/pdf",
    "etag": '"488bf9-ihzkKiz9cWPOtw27PbF4jJ34P68"',
    "mtime": "2026-07-08T00:10:09.590Z",
    "size": 4754425,
    "path": "../client/Reports/webapp-security-report.pdf"
  },
  "/Reports/pentest-lab.pdf": {
    "type": "application/pdf",
    "etag": '"57e8c6-J/YEhOln+tWrDmAfrQElg5EeAnE"',
    "mtime": "2026-07-08T00:11:06.360Z",
    "size": 5761222,
    "path": "../client/Reports/pentest-lab.pdf"
  },
  "/Reports/secure-networks-wlan-802.1x.pdf": {
    "type": "application/pdf",
    "etag": '"5249e8-jintpChnHWcTpnIvAFS9uMjMDPg"',
    "mtime": "2026-07-01T00:12:36.092Z",
    "size": 5392872,
    "path": "../client/Reports/secure-networks-wlan-802.1x.pdf"
  },
  "/Reports/firewall-proxy.pdf": {
    "type": "application/pdf",
    "etag": '"75ab65-i8q0mpPRXwqYSEXcErWisNU9G2A"',
    "mtime": "2026-07-08T00:13:19.990Z",
    "size": 7711589,
    "path": "../client/Reports/firewall-proxy.pdf"
  }
};
const publicAssetBases = {};
function isPublicAssetURL(id = "") {
  if (assets[id]) {
    return true;
  }
  for (const base in publicAssetBases) {
    if (id.startsWith(base)) {
      return true;
    }
  }
  return false;
}
const errorHandler$1 = (error, event) => {
  const res = defaultHandler(error, event);
  return new FastResponse(typeof res.body === "string" ? res.body : JSON.stringify(res.body, null, 2), res);
};
function defaultHandler(error, event) {
  const unhandled = error.unhandled ?? !HTTPError.isError(error);
  const { status = 500, statusText = "" } = unhandled ? {} : error;
  if (status === 404) {
    const url = event.url || new URL(event.req.url);
    const baseURL = "/";
    if (/^\/[^/]/.test(baseURL) && !url.pathname.startsWith(baseURL)) {
      return {
        status: 302,
        headers: new Headers({ location: `${baseURL}${url.pathname.slice(1)}${url.search}` })
      };
    }
  }
  const headers2 = new Headers(unhandled ? {} : error.headers);
  headers2.set("content-type", "application/json; charset=utf-8");
  const jsonBody = unhandled ? {
    status,
    unhandled: true
  } : typeof error.toJSON === "function" ? error.toJSON() : {
    status,
    statusText,
    message: error.message
  };
  return {
    status,
    statusText,
    headers: headers2,
    body: {
      error: true,
      ...jsonBody
    }
  };
}
const errorHandlers = [errorHandler$1];
async function errorHandler(error, event) {
  for (const handler of errorHandlers) {
    try {
      const response = await handler(error, event, { defaultHandler });
      if (response) {
        return response;
      }
    } catch (error2) {
      console.error(error2);
    }
  }
}
const headers = ((m) => function headersRouteRule(event) {
  for (const [key, value] of Object.entries(m.options || {})) {
    event.res.headers.set(key, value);
  }
});
const findRouteRules = /* @__PURE__ */ (() => {
  const $0 = [{ name: "headers", route: "/assets/**", handler: headers, options: { "cache-control": "public, max-age=31536000, immutable" } }];
  return (m, p) => {
    let r = [];
    if (p.charCodeAt(p.length - 1) === 47) p = p.slice(0, -1) || "/";
    let s = p.split("/"), l = s.length;
    if (l > 1) {
      if (s[1] === "assets") {
        r.unshift({ data: $0, params: { "_": s.slice(2).join("/") } });
      }
    }
    return r;
  };
})();
const _lazy_sClx7Z = defineLazyEventHandler(() => import("./_chunks/ssr-renderer.mjs"));
const findRoute = /* @__PURE__ */ (() => {
  const data = { route: "/**", handler: _lazy_sClx7Z };
  return ((_m, p) => {
    return { data, params: { "_": p.slice(1) } };
  });
})();
const APP_ID = "default";
function useNitroApp() {
  let instance = useNitroApp._instance;
  if (instance) {
    return instance;
  }
  instance = useNitroApp._instance = createNitroApp();
  globalThis.__nitro__ = globalThis.__nitro__ || {};
  globalThis.__nitro__[APP_ID] = instance;
  return instance;
}
function useNitroHooks() {
  const nitroApp = useNitroApp();
  const hooks = nitroApp.hooks;
  if (hooks) {
    return hooks;
  }
  return nitroApp.hooks = new HookableCore();
}
function createNitroApp() {
  const hooks = void 0;
  const captureError = (error, errorCtx) => {
    if (errorCtx?.event) {
      const errors = errorCtx.event.req.context?.nitro?.errors;
      if (errors) {
        errors.push({
          error,
          context: errorCtx
        });
      }
    }
  };
  const h3App = createH3App({ onError(error, event) {
    return errorHandler(error, event);
  } });
  let appHandler = (req) => {
    req.context ||= {};
    req.context.nitro = req.context.nitro || { errors: [] };
    return h3App.fetch(req);
  };
  const app = {
    fetch: appHandler,
    h3: h3App,
    hooks,
    captureError
  };
  return app;
}
function createH3App(config) {
  const h3App = new H3Core(config);
  h3App["~findRoute"] = (event) => findRoute(event.req.method, event.url.pathname);
  {
    h3App["~getMiddleware"] = (event, route) => {
      const pathname = event.url.pathname;
      const method = event.req.method;
      const middleware = [];
      {
        const routeRules = getRouteRules(method, pathname);
        event.context.routeRules = routeRules?.routeRules;
        if (routeRules?.routeRuleMiddleware.length) {
          middleware.push(...routeRules.routeRuleMiddleware);
        }
      }
      if (route?.data?.middleware?.length) {
        middleware.push(...route.data.middleware);
      }
      return middleware;
    };
  }
  return h3App;
}
function getRouteRules(method, pathname) {
  const m = findRouteRules(method, pathname);
  if (!m?.length) {
    return { routeRuleMiddleware: [] };
  }
  const routeRules = {};
  for (const layer of m) {
    for (const rule of layer.data) {
      const currentRule = routeRules[rule.name];
      if (currentRule) {
        if (rule.options === false) {
          delete routeRules[rule.name];
          continue;
        }
        if (typeof currentRule.options === "object" && typeof rule.options === "object") {
          currentRule.options = {
            ...currentRule.options,
            ...rule.options
          };
        } else {
          currentRule.options = rule.options;
        }
        currentRule.route = rule.route;
        currentRule.params = {
          ...currentRule.params,
          ...layer.params
        };
      } else if (rule.options !== false) {
        routeRules[rule.name] = {
          ...rule,
          params: layer.params
        };
      }
    }
  }
  const middleware = [];
  const orderedRules = Object.values(routeRules).sort((a, b) => (a.handler?.order || 0) - (b.handler?.order || 0));
  for (const rule of orderedRules) {
    if (rule.options === false || !rule.handler) {
      continue;
    }
    middleware.push(rule.handler(rule));
  }
  return {
    routeRules,
    routeRuleMiddleware: middleware
  };
}
function createHandler(hooks) {
  const nitroApp = useNitroApp();
  const nitroHooks = useNitroHooks();
  return {
    async fetch(request, env, context) {
      globalThis.__env__ = env;
      augmentReq(request, {
        env,
        context
      });
      const ctxExt = {};
      const url = new URL(request.url);
      if (hooks.fetch) {
        const res = await hooks.fetch(request, env, context, url, ctxExt);
        if (res) {
          return res;
        }
      }
      return await nitroApp.fetch(request);
    },
    scheduled(controller, env, context) {
      globalThis.__env__ = env;
      context.waitUntil(nitroHooks.callHook("cloudflare:scheduled", {
        controller,
        env,
        context
      }) || Promise.resolve());
    },
    email(message, env, context) {
      globalThis.__env__ = env;
      context.waitUntil(nitroHooks.callHook("cloudflare:email", {
        message,
        event: message,
        env,
        context
      }) || Promise.resolve());
    },
    queue(batch, env, context) {
      globalThis.__env__ = env;
      context.waitUntil(nitroHooks.callHook("cloudflare:queue", {
        batch,
        event: batch,
        env,
        context
      }) || Promise.resolve());
    },
    tail(traces, env, context) {
      globalThis.__env__ = env;
      context.waitUntil(nitroHooks.callHook("cloudflare:tail", {
        traces,
        env,
        context
      }) || Promise.resolve());
    },
    trace(traces, env, context) {
      globalThis.__env__ = env;
      context.waitUntil(nitroHooks.callHook("cloudflare:trace", {
        traces,
        env,
        context
      }) || Promise.resolve());
    }
  };
}
function augmentReq(cfReq, ctx) {
  const req = cfReq;
  req.ip = cfReq.headers.get("cf-connecting-ip") || void 0;
  req.runtime ??= { name: "cloudflare" };
  req.runtime.cloudflare = {
    ...req.runtime.cloudflare,
    ...ctx
  };
  req.waitUntil = ctx.context?.waitUntil.bind(ctx.context);
}
const cloudflareModule = createHandler({ fetch(cfRequest, env, context, url) {
  if (env.ASSETS && isPublicAssetURL(url.pathname)) {
    return env.ASSETS.fetch(cfRequest);
  }
} });
export {
  cloudflareModule as default
};
