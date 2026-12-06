variable "oci_profile" {
  type    = string
  default = "DEFAULT"
}

variable "tenancy_ocid" {
  description = "OCID del tenancy; se usa también como compartment por defecto."
  type        = string
}

variable "compartment_ocid" {
  description = "OCID del compartment de la VM y la red; null usa el tenancy raíz."
  type        = string
  default     = null
}

variable "availability_domain" {
  description = "Dominio de disponibilidad opcional; null selecciona el primero."
  type        = string
  default     = null
}

variable "ssh_public_key" {
  description = "Contenido de la clave pública SSH, nunca la clave privada."
  type        = string
  sensitive   = true
}

variable "ssh_allowed_cidr" {
  description = "IPv4/CIDR desde donde se permite SSH al puerto 22."
  type        = string
  validation {
    condition     = can(cidrhost(var.ssh_allowed_cidr, 0)) && var.ssh_allowed_cidr != "0.0.0.0/0"
    error_message = "Indique un CIDR IPv4 restringido para SSH."
  }
}

variable "automation_ssh_allowed_cidr" {
  description = "IPv4/CIDR temporal del runner de GitHub Actions para ejecutar Ansible por SSH."
  type        = string
  default     = null
  validation {
    condition     = var.automation_ssh_allowed_cidr == null || (can(cidrhost(var.automation_ssh_allowed_cidr, 0)) && var.automation_ssh_allowed_cidr != "0.0.0.0/0")
    error_message = "Indique un CIDR IPv4 restringido para el runner."
  }
}

variable "name_prefix" {
  type    = string
  default = "sucrexpress"
}

variable "shape" {
  description = "Shape OCI. E3.Flex con 2 OCPU y 16 GB es la opción aprobada; E2.2 queda disponible si se selecciona explícitamente."
  type        = string
  default     = "VM.Standard.E3.Flex"
  validation {
    condition     = contains(["VM.Standard.E2.2", "VM.Standard.E3.Flex"], var.shape)
    error_message = "Use VM.Standard.E2.2 o VM.Standard.E3.Flex."
  }
}
