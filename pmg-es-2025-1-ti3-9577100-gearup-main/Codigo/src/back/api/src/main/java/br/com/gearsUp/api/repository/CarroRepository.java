package br.com.gearsUp.api.repository;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
    
import br.com.gearsUp.api.model.Carro;

@Repository
public interface CarroRepository extends JpaRepository<Carro, Long>{    
        // Método para buscar um carro pela placa
        Optional<Carro> findByPlaca(String placa);
    
        // Método para buscar um carro pelp id do cliente
        List<Carro> findByClienteId(Long id);
    
    
}
