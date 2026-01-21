package br.com.gearsUp.api.repository;

import br.com.gearsUp.api.model.Cliente;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface ClienteRepository extends JpaRepository<Cliente, Long> {
    Optional<Cliente> findByEmail(String email);
    Optional<Cliente> findByNomeAndCelular(String nome, String telefone);

}
