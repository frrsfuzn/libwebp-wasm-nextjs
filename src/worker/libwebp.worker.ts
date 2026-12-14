import wasm from "../wasmjs/webp";
let WasmModule: any;

function convertToWebp(WasmModule: any, image: ImageData, quality: number, id: number) {
    const api = {
        version: WasmModule.cwrap("version", "number", []),
        create_buffer: WasmModule.cwrap("create_buffer", "number", [
          "number",
          "number",
        ]),
        destroy_buffer: WasmModule.cwrap("destroy_buffer", "", ["number"]),
        encode: WasmModule.cwrap("encode", "", [
          "number",
          "number",
          "number",
          "number",
        ]),
        free_result: WasmModule.cwrap("free_result", "", ["number"]),
        get_result_pointer: WasmModule.cwrap("get_result_pointer", "number", []),
        get_result_size: WasmModule.cwrap("get_result_size", "number", []),
      };
      const p = api.create_buffer(image.width, image.height);
      WasmModule.HEAP8.set(image.data, p);
      api.encode(p, image.width, image.height, quality);
      const resultPointer = api.get_result_pointer();
      const resultSize = api.get_result_size();
      const resultView = new Uint8Array(
        WasmModule.HEAP8.buffer,
        resultPointer,
        resultSize
      );
      const result = new Uint8Array(resultView);
      api.free_result(resultPointer);
      api.destroy_buffer(p);
      postMessage({ id, result, resultSize });
}

addEventListener("message", async ({ data: { baseUrl, image, quality, id } }) => {
    try {
      if(!WasmModule){
          WasmModule = await wasm({}, baseUrl);
      }
      if(WasmModule && image && quality && typeof id === "number"){
        convertToWebp(WasmModule, image, quality, id)
      }
    } catch (error) {
      postMessage({
        id,
        error: error instanceof Error ? error.message : "Unknown conversion error",
      });
    }
});

export {};
