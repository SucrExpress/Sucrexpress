variable "oci_profile" {
  type    = string
  default = "DEFAULT"
}

variable "compartment_ocid" {
  type = string
}

data "oci_objectstorage_namespace" "current" {}

resource "oci_objectstorage_bucket" "tfstate" {
  compartment_id = var.compartment_ocid
  namespace      = data.oci_objectstorage_namespace.current.namespace
  name           = "sucrexpress-tfstate"
  access_type    = "NoPublicAccess"
  storage_tier   = "Standard"
  versioning     = "Enabled"
}

output "bucket" {
  value = oci_objectstorage_bucket.tfstate.name
}

output "namespace" {
  value = data.oci_objectstorage_namespace.current.namespace
}
