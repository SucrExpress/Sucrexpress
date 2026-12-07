# Infraestructura de SucreExpress en OCI

## GitHub Actions

El workflow de `dev` (`.github/workflows/dev.yml`, en esa rama) ejecuta pruebas unitarias, de integración y E2E de NestJS y Next.js por cada push. El workflow de `main` (`.github/workflows/main.yml`) construye y publica las dos imágenes en Docker Hub, aplica Terraform y ejecuta Ansible para que la VM descargue esas imágenes y levante Compose. La opción manual `destruir` en ese mismo workflow destruye la VM y su red usando el mismo estado remoto; no borra el bucket de estado.

GitHub Actions requiere los secretos `DOCKERHUB_USERNAME`, `DOCKERHUB_TOKEN`, `OCI_USER_OCID`, `OCI_FINGERPRINT`, `OCI_TENANCY_OCID`, `OCI_REGION`, `OCI_PRIVATE_KEY`, `VM_SSH_PRIVATE_KEY`, `VM_SSH_PUBLIC_KEY`, `SUCREXPRESS_API_ENV`, `SUCREXPRESS_WEB_ENV`, `SQA_EMAIL` y `SQA_PASSWORD`. Las variables del repositorio son `OCI_NAMESPACE`, `VM_SSH_ALLOWED_CIDR` y, opcionalmente, `NEXT_PUBLIC_GOOGLE_MAPS_KEY`. Los dos secretos `SUCREXPRESS_*_ENV` contienen el contenido completo de cada `.env` de prueba autorizado. El workflow abre SSH al runner solo durante el despliegue y cierra esa regla al terminar. Tras levantar los contenedores, Ansible instala `cloudflared` y muestra la URL temporal de TryCloudflare en el registro del trabajo.

`terraform/` crea una VM Ubuntu 24.04 en `VM.Standard.E3.Flex` con 2 OCPU y 16 GB, VCN, subred pública y privada, salida a Internet e IP pública. La alternativa `VM.Standard.E2.2` se puede seleccionar explícitamente si hay capacidad. El compartment predeterminado es el tenancy raíz. Las reglas de red admiten SSH solo desde el CIDR indicado y HTTP/HTTPS desde Internet.

`bootstrap/` administra únicamente el bucket privado y versionado `sucrexpress-tfstate`. El estado de la VM se guarda allí mediante el backend nativo OCI, con bloqueo. El bucket se conserva cuando se destruye la VM. Los archivos de estado, planes y variables locales están excluidos de Git.

## Variables locales

El proveedor y backend usan el perfil `DEFAULT` de `~/.oci/config`. Terraform requiere `TF_VAR_tenancy_ocid`, `TF_VAR_ssh_public_key` y `TF_VAR_ssh_allowed_cidr`. La última variable debe ser un CIDR restringido, por ejemplo `203.0.113.10/32`. Se puede elegir otro compartment mediante `TF_VAR_compartment_ocid`; no se guardan OCID, claves ni archivos `.env` en el repositorio.

Inicializar el backend de la VM con el bucket y el namespace de Object Storage:

```powershell
$namespace = terraform -chdir=infra/bootstrap output -raw namespace
terraform -chdir=infra/terraform init -backend-config="bucket=sucrexpress-tfstate" -backend-config="namespace=$namespace" -backend-config="key=vm/terraform.tfstate" -backend-config="config_file_profile=DEFAULT"
terraform -chdir=infra/terraform plan
terraform -chdir=infra/terraform apply
terraform -chdir=infra/terraform output -raw public_ip
```

La opción de destrucción usa el mismo backend, credenciales y variables:

```powershell
terraform -chdir=infra/terraform destroy
```

No ejecutar `destroy` desde una carpeta o backend distinto: Terraform debe leer el mismo estado remoto. La VM E3.Flex es de pago mientras esté encendida.

## Configuración y despliegue con Ansible

`ansible/provision.yml` instala Docker Engine, Compose, Git, UFW e iptables. Permite SSH, 80 y 443 y comprueba las reglas reales de iptables. `ansible/deploy.yml` clona `main`, coloca los dos archivos `.env` privados, descarga las imágenes de Docker Hub y comprueba `/login` por HTTP.

`ansible/trycloudflare.yml` instala `cloudflared` desde el repositorio oficial y habilita el servicio `sucrexpress-trycloudflare`. El servicio conecta `http://127.0.0.1:80` con una URL pública `https://*.trycloudflare.com`; el playbook comprueba `/login` a través del túnel y muestra el enlace en el log de GitHub Actions. No requiere cuenta ni dominio de Cloudflare. La URL cambia si el servicio o la VM se reinician y el túnel no tiene garantía de disponibilidad; para una dirección estable se necesita un túnel con nombre y un dominio.

Ejecutar desde un controlador con Ansible y acceso SSH a la VM:

```text
ansible-playbook -i inventory.ini infra/ansible/provision.yml
ansible-playbook -i inventory.ini infra/ansible/deploy.yml -e local_api_env_file=/ruta/segura/api.env -e local_web_env_file=/ruta/segura/web.env
```

Crear `inventory.ini` a partir de `ansible/inventory.ini.example` con la IP pública de Terraform y la ruta local de la clave SSH privada. No agregar ese inventario ni las claves al repositorio. El puerto 443 queda preparado para una etapa posterior de HTTPS/Cloudflare; el despliegue actual responde por HTTP en el puerto 80.
