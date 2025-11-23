# =============================================
# Dockerfile para SQL Server
# =============================================
FROM mcr.microsoft.com/mssql/server:2019-latest

# Variables de entorno
ENV ACCEPT_EULA=Y
ENV MSSQL_PID=Developer

# Crear directorio para scripts
USER root
RUN mkdir -p /usr/config
WORKDIR /usr/config

# Copiar scripts de inicialización
COPY ./scripts/ /usr/config/

# Script de inicialización
COPY ./scripts/entrypoint.sh /usr/config/entrypoint.sh
RUN chmod +x /usr/config/entrypoint.sh

# Exponer puerto
EXPOSE 1433

# Ejecutar script de inicialización
CMD ["/bin/bash", "/usr/config/entrypoint.sh"]