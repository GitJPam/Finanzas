"use client";

import { Settings, User, Bell, Palette, Shield, Database, Download, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ExportDialog } from "@/components/shared/export-dialog";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export function SettingsContent() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Settings className="h-6 w-6" />
          Configuración
        </h1>
        <p className="text-muted-foreground">
          Personaliza tu experiencia en la aplicación
        </p>
      </div>

      {/* Perfil */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <User className="h-5 w-5" />
            Perfil
          </CardTitle>
          <CardDescription>Información de tu cuenta</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-4">
            <Avatar className="h-16 w-16">
              <AvatarImage src="" />
              <AvatarFallback className="text-lg">UP</AvatarFallback>
            </Avatar>
            <Button variant="outline">Cambiar Avatar</Button>
          </div>
          <div className="grid gap-4 grid-cols-1 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="name">Nombre</Label>
              <Input id="name" placeholder="Tu nombre" defaultValue="Usuario Prueba" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" placeholder="tu@email.com" defaultValue="usuario@email.com" />
            </div>
          </div>
          <Button>Guardar Cambios</Button>
        </CardContent>
      </Card>

      {/* Preferencias */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Palette className="h-5 w-5" />
            Preferencias
          </CardTitle>
          <CardDescription>Personaliza la apariencia y el comportamiento</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <Label>Tema Oscuro</Label>
              <p className="text-sm text-muted-foreground">Usar tema oscuro en la aplicación</p>
            </div>
            <Switch />
          </div>
          <Separator />
          <div className="flex items-center justify-between">
            <div>
              <Label>Moneda Predeterminada</Label>
              <p className="text-sm text-muted-foreground">Moneda para nuevos registros</p>
            </div>
            <Select defaultValue="COP">
              <SelectTrigger className="w-[120px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="COP">COP ($)</SelectItem>
                <SelectItem value="USD">USD ($)</SelectItem>
                <SelectItem value="EUR">EUR (€)</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Separator />
          <div className="flex items-center justify-between">
            <div>
              <Label>Idioma</Label>
              <p className="text-sm text-muted-foreground">Idioma de la interfaz</p>
            </div>
            <Select defaultValue="es">
              <SelectTrigger className="w-[120px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="es">Español</SelectItem>
                <SelectItem value="en">English</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Notificaciones */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Bell className="h-5 w-5" />
            Notificaciones
          </CardTitle>
          <CardDescription>Configura las alertas y recordatorios</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <Label>Alertas de Presupuesto</Label>
              <p className="text-sm text-muted-foreground">Notificar cuando se exceda un presupuesto</p>
            </div>
            <Switch defaultChecked />
          </div>
          <Separator />
          <div className="flex items-center justify-between">
            <div>
              <Label>Recordatorios de Pago</Label>
              <p className="text-sm text-muted-foreground">Recordatorios antes de fechas de pago</p>
            </div>
            <Switch defaultChecked />
          </div>
          <Separator />
          <div className="flex items-center justify-between">
            <div>
              <Label>Resumen Semanal</Label>
              <p className="text-sm text-muted-foreground">Email semanal con resumen financiero</p>
            </div>
            <Switch />
          </div>
        </CardContent>
      </Card>

      {/* Seguridad */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Shield className="h-5 w-5" />
            Seguridad
          </CardTitle>
          <CardDescription>Protege tu cuenta</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Button variant="outline" className="w-full sm:w-auto">
            Cambiar Contraseña
          </Button>
        </CardContent>
      </Card>

      {/* Datos */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Database className="h-5 w-5" />
            Datos
          </CardTitle>
          <CardDescription>Exporta o importa tus datos</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap gap-2">
            <ExportDialog trigger={
              <Button variant="outline">
                <Download className="mr-2 h-4 w-4" />
                Exportar Datos
              </Button>
            } />
            <Button variant="outline">
              <Upload className="mr-2 h-4 w-4" />
              Importar Datos
            </Button>
          </div>
          <p className="text-xs text-muted-foreground">
            Exporta tus datos en formato Excel, CSV, JSON o PDF. 
            Importa datos desde archivos Excel.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
