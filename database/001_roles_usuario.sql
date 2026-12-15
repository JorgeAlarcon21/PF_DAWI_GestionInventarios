-- SQL Server. Ejecutar en la base del proyecto con SSMS o sqlcmd.
-- 1. Migración. Los usuarios existentes conservan sus datos y reciben USER.
SET XACT_ABORT ON;
BEGIN TRANSACTION;

IF COL_LENGTH(N'dbo.Usuario', N'rol') IS NULL
BEGIN
    ALTER TABLE dbo.Usuario ADD rol varchar(5) NOT NULL
        CONSTRAINT DF_Usuario_rol DEFAULT ('USER') WITH VALUES;
END;

IF NOT EXISTS (
    SELECT 1 FROM sys.columns
    WHERE object_id = OBJECT_ID(N'dbo.Usuario')
      AND name = N'rol' AND default_object_id <> 0
)
    ALTER TABLE dbo.Usuario ADD CONSTRAINT DF_Usuario_rol DEFAULT ('USER') FOR rol;

-- Compilar la restricción después del ADD y exigir mayúsculas aun en bases CI.
IF OBJECT_ID(N'dbo.CK_Usuario_rol', N'C') IS NULL
    EXEC(N'ALTER TABLE dbo.Usuario WITH CHECK ADD CONSTRAINT CK_Usuario_rol
        CHECK (rol IS NOT NULL AND rol COLLATE Latin1_General_100_BIN2 IN (''ADMIN'', ''USER'')
               AND DATALENGTH(rol) = LEN(rol))');

ALTER TABLE dbo.Usuario WITH CHECK CHECK CONSTRAINT CK_Usuario_rol;
COMMIT TRANSACTION;
GO

-- 2. Ejecutar por separado tras verificar que Jorge es la cuenta del responsable.
UPDATE dbo.Usuario
SET rol = 'ADMIN'
WHERE username COLLATE Latin1_General_100_BIN2 = N'Jorge' AND rol = 'USER';
GO

SELECT id, username, rol FROM dbo.Usuario WHERE username = N'Jorge';
