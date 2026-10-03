declare module "npm:hono" {
  export class Hono {
    use(path: string | string[], ...handlers: any[]): void;
    get(path: string, handler: (c: any) => any): void;
    post(path: string, handler: (c: any) => any): void;
    onError(handler: (error: unknown, c: any) => any): void;
  }
}

declare module "npm:hono/cors" {
  export function cors(options: Record<string, unknown>): any;
}

declare module "npm:hono/logger" {
  export function logger(...args: any[]): any;
}

declare module "jsr:@supabase/supabase-js@2.49.8" {
  export function createClient(url: string | undefined, key: string | undefined): any;
}

declare const Deno: {
  env: {
    get(key: string): string | undefined;
  };
  serve: (handler: (request: Request) => Response | Promise<Response>) => void;
};
