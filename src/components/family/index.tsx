"use client";

import { Users, UserPlus, Settings, Crown, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";

const mockFamilyMembers = [
  { id: "1", name: "Juan Pérez", email: "juan@email.com", role: "ADMIN", avatar: null },
  { id: "2", name: "María García", email: "maria@email.com", role: "MEMBER", avatar: null },
  { id: "3", name: "Carlos López", email: "carlos@email.com", role: "MEMBER", avatar: null },
];

export function FamilyContent() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Users className="h-6 w-6" />
            Familia
          </h1>
          <p className="text-muted-foreground">
            Gestiona y comparte gastos con tu familia
          </p>
        </div>
        <Button>
          <UserPlus className="mr-2 h-4 w-4" />
          Invitar Miembro
        </Button>
      </div>

      {/* Info Card */}
      <Card className="bg-muted/50">
        <CardContent className="pt-6">
          <div className="flex items-start gap-4">
            <Users className="h-8 w-8 text-muted-foreground" />
            <div>
              <h3 className="font-medium">Comparte tus finanzas</h3>
              <p className="text-sm text-muted-foreground mt-1">
                Invita a miembros de tu familia para compartir gastos, presupuestos y metas de ahorro.
                Cada miembro tendrá su propio espacio pero podrán ver y colaborar en las finanzas compartidas.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Miembros */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Miembros de la Familia</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {mockFamilyMembers.map((member) => (
              <div
                key={member.id}
                className="flex items-center justify-between p-4 rounded-lg border"
              >
                <div className="flex items-center gap-3">
                  <Avatar>
                    <AvatarImage src={member.avatar || ""} />
                    <AvatarFallback>
                      {member.name
                        .split(" ")
                        .map((n) => n[0])
                        .join("")
                        .toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-medium flex items-center gap-2">
                      {member.name}
                      {member.role === "ADMIN" && <Crown className="h-4 w-4 text-yellow-500" />}
                    </p>
                    <p className="text-sm text-muted-foreground">{member.email}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant={member.role === "ADMIN" ? "default" : "secondary"}>
                    {member.role === "ADMIN" ? "Administrador" : "Miembro"}
                  </Badge>
                  <Button variant="ghost" size="icon">
                    <Settings className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Gastos Compartidos */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Gastos Compartidos Recientes</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-muted-foreground">
            <Users className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>No hay gastos compartidos aún</p>
            <p className="text-sm">Los gastos que marques como compartidos aparecerán aquí</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
