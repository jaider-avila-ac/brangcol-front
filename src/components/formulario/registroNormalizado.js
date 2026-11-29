// register de react-hook-form que normaliza el valor al salir del campo, para que se vea como se va a guardar
export function registroNormalizado(register, setValue, nombre, normalizar, opciones = {}) {
  return register(nombre, {
    ...opciones,
    onBlur: (e) => setValue(nombre, normalizar(e.target.value), { shouldValidate: true, shouldDirty: true }),
  })
}

// Validacion que acepta vacio y, si hay algo, revisa el formato
export function formato(prueba, mensaje) {
  return (valor) => prueba(valor || '') || mensaje
}
