package com.cibertec.gestioninventarios.dto;

import com.cibertec.gestioninventarios.model.RolUsuario;
import lombok.Getter;
import lombok.Setter;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class LoginResponse {

    private Integer id;
    private String username;
    private RolUsuario rol;
    private String mensaje;
}
