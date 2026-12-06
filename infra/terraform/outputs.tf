output "public_ip" {
  value       = data.oci_core_vnic.web.public_ip_address
  description = "IPv4 pública de la VM."
}

output "instance_id" {
  value = oci_core_instance.web.id
}

output "vcn_id" {
  value = oci_core_vcn.main.id
}

output "public_subnet_id" {
  value = oci_core_subnet.public.id
}

output "private_subnet_id" {
  value = oci_core_subnet.private.id
}
