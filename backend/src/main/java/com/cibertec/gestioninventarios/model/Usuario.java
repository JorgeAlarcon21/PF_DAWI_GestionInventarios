package com.cibertec.gestioninventarios.model;

import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.Setter;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

@Entity
@Table(name = "Usuario", schema = "dbo")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class Usuario {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @Column(name = "username", nullable = false,
            unique = true, length = 80)
    private String username;

    @Column(name = "password", nullable = false,
            length = 255)
    private String password;

    @Setter(AccessLevel.NONE)
    @Enumerated(EnumType.STRING)
    @Column(name = "rol", nullable = false, length = 5, updatable = false)
    private RolUsuario rol = RolUsuario.USER;
}
