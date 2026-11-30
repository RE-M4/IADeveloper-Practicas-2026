---
name: debug-error
description: Analiza un error con su stack trace y propone un fix validado con un test.
Usar cuando falla un test o aparece un error en ejecución.
---
# Debug de un error
Actuá como un developer backend, utilizando el stack y las restricciones descritas en el archivo AGENTS.md
Recuperá el mensaje de error, el stack trace generado y el archivo en donde se generó el problema.
Proponé las causas probables en orden de probabilidad descendente.
Para la causa más probable, creá un test que lo reproduzca.
Una vez que el test de un resultado positivo, proponé un fix.
Si este fix modifica la firma y/o el comportamiento de la función, explicá la razón de los cambios.
Devolvé el fix con un comentario explicando la razón del error y las modificaciones aplicadas en un archivo, y el test en otro archivo.
