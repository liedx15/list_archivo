/**
 * Administrador Controller
 *
 * @author Edward Prieto <edwarock@live.com>
 * @since 10/12/2015
 */

$(document).ready(function() {
////Varios/////
    //Funcion Evita Espacios En los TextArea
    $( "#summary" ).keyup(function() {
        var val = $(this).val();
        $(this).val(ltrim(val));
    });
    $( "#des" ).keyup(function() {
        var val = $(this).val();
        $(this).val(ltrim(val));
    });
    //Validacion de campos solo numeros y/o Letras
    jQuery(document).ready(function() {
        jQuery('.solo_letras').keypress(function(tecla) {
            if((tecla.charCode <60 || tecla.charCode > 192) && (tecla.charCode <20 || tecla.charCode > 47)) return false;
        });
    });
    jQuery(document).ready(function() {
        jQuery('.solo_numeros').keypress(function(tecla) {
            if(tecla.charCode < 48 || tecla.charCode > 57) return false;
        });
    });
    //Validador Tipo de Solicitud
    setTimeout(function (){
        var item_calltype = $("#item_calltype").val();
        if (item_calltype === undefined) {
            $(".incidentAsoci").show();
            $(".iaProblem").show();
            $(".impactFunc").show();
            $("#iaRFC").show();
        }
        if (item_calltype == 2 || item_calltype == 3 || item_calltype == 4) {
            $(".incidentAsoci").hide();
            $(".iaProblem").hide();
            $(".impactFunc").hide();
        }
        if (item_calltype == 3) {
            $("#iaRFC").hide();
        }else{
            $("#iaRFC").show();
        }
    }, 100);
    //Agrega la clase de required para los estilos del lable
    $('#medium').on("change", function () {
        var item_status = $(this).val();
        if (item_status == 7) {
            $(".add-required").addClass("required");
            $(".add-required").html("* Tipo Error ");
        }
    });
    // Funcion datepicker campos de Fecha
    $(function() {
        $(".datepicker").datepicker({ dateFormat: 'dd/mm/yy' });
    });

    // Organizar tabla
    $(function() {
        $("#myTable").tablesorter({ sortList: [[0,0], [1,0]] });
    });

    //Popup Sin usar
    /*$('#open').on("click", function () {
        $('#popup').fadeIn('slow');
        //$('body').css('opacity', '0.5');
        return false;
    });
    $('#close').on("click", function () {
        $('#popup').fadeOut('slow');
        //$('body').css('opacity', '1');
        return false;
    });*/

    ///Mostrar el contenido de los manuales
    $('.link-maunales').on("click", function () {
        var cambio = $(this).attr('data-link');
        if (cambio == 1) {
            $(".manuales-hide").hide();
            $(".contenido-manuales-sp").show();
        } else if (cambio == 2) {
            $(".manuales-hide").hide();
            $(".contenido-manuales-fs").show();
        } else if (cambio == 3) {
            $(".manuales-hide").hide();
            $(".contenido-manuales-mu").show();
        }
    });

    //llama funcion para cargar el drop down con el id del estado de la solicitud
    $('#ict').on("change", function () {
        changeStateNewRequest();
    });
////Varios/////

////Inicio Incidente Asociado/////
    $('.item_calltype').on("change", function () {
        var incidente = $(".item_calltype option:selected" ).val();
        if (incidente!=1) {
            $(".incidentAsoci").hide();
            $(".impactFunc").hide();
            $("#iaRFC").show();
        }
        else{
            $(".incidentAsoci").show();
            $(".impactFunc").show();
            $("#iaRFC").show();
        }
        if (incidente == 3) {
            $("#iaRFC").hide();
        }
    });

    //Validacion del Incidente Asociado
    $('.associated_incident').on("click", function () {
        var valor = $(this).val();
        if (valor=='si') {
            $(".item_associated_inceidente").val("");
            $(".item_associated_inceidente").show();
            $(".item_associated_inceidente").attr("required", "true");
            $("#projectid").hide();
        }else{
            $(".item_associated_inceidente").val("");
            $(".item_associated_inceidente").hide();
            $(".item_associated_inceidente").attr("required", "false");
            $("#item_associated_RFC").attr('readonly', false);
            $("#item_associated_RFC").val();
            $("#no-option").attr("disabled", false);
            $("#projectid").show();
        }
    });

    ///Consultar lista de incidentes asociados/////
  ///Consultar lista de incidentes asociados/////
    setTimeout(function (){
        var item_id = $('.item_id').val();
        var item_calltype = $('#item_calltype').val();
        
        if (item_calltype == 3 || item_calltype == 6) {
            if (item_id) {
                var datos = {item_id: item_id};
                
                $.ajax({
                    type: 'POST',
                    url: 'modules/helpdesk/controller/controller.php?f=Select_lista_incidentesAsociados',
                    data: datos,
                    dataType: 'json', // Corregido a dataType (T mayúscula)
                    cache: false,
                })
                .success(function (data) {
                    // CORRECCIÓN: Eliminada la línea var data = $.parseJSON(data);
                    // data ya es un objeto listo para usar
                    if (data) {
                        if (data.contenido) {
                            $('.IAExiste').show();
                            $('.ListaIncidentesAsociados').html(data.contenido);
                        }
                    }
                })
                .error(function (hrx, ajaxOptions, throwError) {
                   console.log('Error al cargar incidentes asociados');
                });
            }
        }
    }, 200);

    //desplegar y ocultar lista
    $('.toggle_ListaIA').on("click", function () {
        var value = $(this).attr('data-value');
        if (value == 0) {
            $(this).val("Ocultar");
            $(this).attr('data-value',"1");
        }else{
            $(this).val("Mostrar");
            $(this).attr('data-value',"0");
        }
        $(".ListaIncidentesAsociados").toggle();
    });

////Fin Incidente Asociado/////

////Inicio Impacto Funcionalidad/////
    ///Consultar Impacto Informacion Adicional/////
    ///Consultar Impacto Informacion Adicional/////
    setTimeout(function (){
        var item_id = $('.item_id').val();
        var vista = $('.vistaJquery').val();
        
        if (vista == 2) {
            if (item_id) {
                var datos = {item_id: item_id};
                
                $.ajax({
                    type: 'POST',
                    url: 'modules/helpdesk/controller/controller.php?f=Select_Modulos_Impacto_infoAdicional',
                    data: datos,
                    dataType: 'json', // Corregido: T mayúscula
                    cache: false,
                })
                .success(function (data) {
                    // CORRECCIÓN: Eliminada la línea $.parseJSON(data)
                    // data ya es un objeto listo para usar
                    if (data) {
                        if (data.contenido) {
                            $('.impacto_content').show();
                            $('.impactos_registrados').html(data.contenido);
                        }
                        if (data.module_name) {
                            $('.ImpactoExiste').show();
                            $('.ImpactExiste').text("SI");
                        }
                    } else {
                        $('.impactos_registrados').html("");
                    }
                })
                .error(function (hrx, ajaxOptions, throwError) {
                   console.log('Error cargando información adicional de impacto');
                });
            }
        }
    }, 100);

    ///Nuevo Registro Lista & Dropbox /////
    $('.impact_functionality').on("click", function () {
        var valor = $(this).val();
        if (valor=='si') {
            $(".option_impact").show();
            $(".option_impact_functionality").attr("required", "true");
                $.ajax({
                    type: 'POST',
                    url: 'modules/helpdesk/controller/controller.php?f=Select_Modulos_Impacto',
                    datatype: 'json',
                    cache: false,
                })
                .success(function (data) {
                    var data = $.parseJSON(data);
                        if (data) {
                            $('.option_impact_functionality').html(data.contenido);
                        }else{
                            return false;
                        };
                })
                .error(function (hrx, ajaxOptions, throwError) {
                  console.log('Error');
                });
        }else{
            $(".option_impact").hide();
            $(".option_impact_functionality").attr("required", "false");
            $(".contenido_modulo").html("");
            $('#count').val("0");
            $('.modulo_add').attr('data-count',"0");
            $('#count').attr('data-reload',"0");
             $('.hidden_items').css('visibility', 'hidden');
        }
    });

    //consulta los impactos//
   // consulta los impactos //
        setTimeout(function () {
            var vista = $('.vistaJquery').val();

            if (vista == 4 || vista == 1) {
                var item_id = $('.item_id').val();

                if (item_id) {
                    var datos = { item_id: item_id };

                    $.ajax({
                        type: 'POST',
                        url: 'modules/helpdesk/controller/controller.php?f=Select_Modulos_Impacto_lista',
                        data: datos,
                        dataType: 'json',   // T mayúscula
                        cache: false
                    })
                    .success(function (data) {
                        // data YA es un objeto JSON

                        if (data && data.contenido) {
                            $(".option_impact").show();
                            $("#radio_1").prop('checked', true);
                            $('.impactos_registrados').html(data.contenido);

                            // consultar lista
                            $.ajax({
                                type: 'POST',
                                url: 'modules/helpdesk/controller/controller.php?f=Select_Modulos_Impacto',
                                dataType: 'json',
                                cache: false
                            })
                            .success(function (data2) {
                                // data2 YA es objeto
                                if (data2 && data2.contenido) {
                                    $('.option_impact_functionality').html(data2.contenido);
                                } else {
                                    return false;
                                }
                            })
                            .error(function (hrx, ajaxOptions, throwError) {
                                console.log('Error');
                            });
                        }
                    })
                    .error(function (hrx, ajaxOptions, throwError) {
                        console.log('Error');
                    });
                }
            }
        }, 100);

    /// Agregar inputs /////
    $('.modulo_add').on("click", function () {
        var variable = parseInt($('#count').attr('data-reload'));
        if (variable!=0) {
        }else{
            $('#count').val("0");
            $('.modulo_add').attr('data-count',"0");
            $('#count').attr('data-reload',"0");
        }
        var count = parseInt($(this).attr('data-count'));
        var i = (count + 1);
        var text = $( "#option_impact_functionality option:selected" ).text();
        var value =$( "#option_impact_functionality option:selected" ).val();
        var fields = $( ".activeInput" ).serializeArray();
        if (i == 1) {
            $(this).attr('data-count',i);
            $('#count').val(i);
            $('#count').attr('data-reload',i);
            $(".contenido_modulo").append('<br class="impacto_ceraddo_'+count+'"> <span class="impacto_ceraddo_'+count+'">'+text+' <img class="cerrar_impacto" data-countImpacto="'+count+'" src="images/cerrar.png" height="12" width="12"> <input type="hidden" id="input_'+count+'" class="activeInput" name="input_'+count+'" value="'+value+'" data-name ="'+text+'" readonly /> </span>');
        }else if (i > 1){
            var a;
            jQuery.each( fields, function( i, field ) {
                if (field.value == value) {
                    alert(" El Campo Ya se Agrego ");
                    a=0;
                }else{
                    a=1;
                }
            });
            if (a==1) {
                $(this).attr('data-count',i);
                $('#count').val(i);
                $('#count').attr('data-reload',i);
                $(".contenido_modulo").append('<br class="impacto_ceraddo_'+count+'"> <span class="impacto_ceraddo_'+count+'">'+text+' <img class="cerrar_impacto" data-countImpacto="'+count+'" src="images/cerrar.png" height="12" width="12"> <input type="hidden" id="input_'+count+'" class="activeInput" name="input_'+count+'" value="'+value+'" data-name ="'+text+'" readonly /> </span>');
            };
        }
    });

    // Cerrar Impacto
    $('.contenido_modulo').on('click','.cerrar_impacto',function(e){
        var count = parseInt($('#count').attr('data-reload'));
        var i = (count - 1);
        $('#count').attr('data-reload',i);
        var count = $(this).attr('data-countImpacto');
        $(".impacto_ceraddo_"+count).remove();
    });

    ///Borrar impactos en la tabla/////
    $('.impactos_registrados').on('click','.borrar_impacto',function(e){
        confirmacion='Desea Eliminar el impacto?';
        if(confirm(confirmacion)){
            var item_id = $(this).attr('data-id');
            var datos={item_id:item_id}
            $.ajax({
                type: 'POST',
                url: 'modules/helpdesk/controller/controller.php?f=Delete_Modulos_Impacto',
                data: datos,
                datatype: 'json',
                cache: false,
            })
            .success(function (data) {
                var data = $.parseJSON(data);
                if (data) {
                    $( ".delete_impact_"+item_id ).remove();
                    alert(data.contenido);
                }else{
                    alert(data.contenido);
                }
            })
            .error(function (hrx, ajaxOptions, throwError) {
              console.log('Error');
            });
        }
    });

    //Visibilidad campos de Control ITC
     $('.impactos_registrados').on('click','.edit_impact',function(e){
        $('.edit_impact').css("background-color", "");
        $('.hidden_items').css('visibility', 'hidden');
        var item_id = (parseInt($(this).attr('data-id')));
        $(this).css("background-color", "#80BFFF");
        //Consulta campos registrados de Control ITC
        if (item_id) {
            var datos={item_id:item_id}
            $.ajax({
                type: 'POST',
                url: 'modules/helpdesk/controller/controller.php?f=Select_Modulos_Impacto_id_infoModulo',
                data: datos,
                datatype: 'json',
                cache: false,
            })
            .success(function (data) {
                var data = $.parseJSON(data);
                    if (data) {
                        $('.hidden_items').css('visibility', 'visible');
                        $('.contenidoUno').html(data.contenido);
                    }
            })
            .error(function (hrx, ajaxOptions, throwError) {
               console.log('Error');
            });
        }
    });

    //Actualiza los Campos Nuevos de impactos Control ITC
    $('.contenidoUno').on('click','.UpdateModulosImpacto',function(e){
        var campoUno = $('#items_justified').val();
        var campoDos = $('input:radio[id="items_accept"]:checked').val();
        if ( campoUno!=" " && campoDos!=undefined ) {
            var datos = {items_id:$('#items_justified').attr('data-iditem'), items_accept:$('input:radio[id="items_accept"]:checked').val(), items_justified:$('#items_justified').val()};
               console.log(datos);
                $.ajax({
                    type: 'POST',
                    url: 'modules/helpdesk/controller/controller.php?f=Update_Modulos_Impacto_id',
                    data: datos,
                    datatype: 'json',
                    contentType: "application/x-www-form-urlencoded",
                    cache: false,
                    timeout: 60000,
                    async: false,
                })
                .success(function (data) {
                    var data = $.parseJSON(data);
                    if (data) {
                        if (data.contenido=="Exito") {
                            alert("Registro Guardado");
                            $('.hidden_items').css('visibility', 'hidden');
                            $('.edit_impact').css("background-color", "");
                        }
                    }
                })
                .error(function (hrx, ajaxOptions, throwError) {
                   console.log('Error');
                });
        }else {
            alert("Diligencie los campos");
        }
    });

    setTimeout(function () {

        var item_id = $('.item_id').val();

        if (item_id) {

            var datos = { item_id: item_id };

            $.ajax({
                type: 'POST',
                url: 'modules/helpdesk/controller/controller.php?f=Consolidado_Modulos_Impacto',
                data: datos,
                dataType: 'json',   // T mayúscula
                cache: false
            })
            .success(function (data) {
                // data YA es un objeto, NO usar $.parseJSON

                if (data && data.contenido && data.contenido >= 1) {
                    $('.consolidado_impacto').show();
                }
            })
            .error(function (hrx, ajaxOptions, throwError) {
                console.log('Error');
            });
        }

    }, 100);


////Fin Impacto Funcionalidad/////

//Filtro mostrar helpdesk_items_has_fechas_estados
    $('#medium').on("change", function () {
        var item_status = $(this).val();
        if (item_status == 25) {
            //$(".div_fecha").hide();
            $(".div_fecha_entendimiento").show();
        } else if (item_status == 28) {
            //$(".div_fecha").hide();
            $(".div_fecha_analisis").show();
        } else if (item_status == 51) {
            //$(".div_fecha").hide();
            $(".div_fecha_desarrollo").show();
            $(".div_fecha_entrega_qa").show();
        } else if (item_status == 89) {
            //$(".div_fecha").hide();
            $(".div_fecha_empaquetamiento").show();
        } else if (item_status == 90) {
            //$(".div_fecha").hide();
            $(".div_fecha_certificacion").show();
        } else{
           // $(".div_fecha").hide();
        }
    });
    //ocultar los campos helpdesk_items_has_fechas_estados
    setTimeout(function (){
        var item_status = $("#item_status").val();
        if (item_status == 14 || item_status == 87 || item_status == 93) {
            $(".div_fecha_entendimiento").hide();
            $(".div_fecha_analisis").hide();
            $(".div_fecha_desarrollo").hide();
            $(".div_fecha_entrega_qa").hide();
            $(".div_fecha_empaquetamiento").hide();
            $(".div_fecha_certificacion").hide();
        }
        if (item_status == 25 || item_status == 86) {
            $(".div_fecha_analisis").hide();
            $(".div_fecha_desarrollo").hide();
            $(".div_fecha_entrega_qa").hide();
            $(".div_fecha_empaquetamiento").hide();
            $(".div_fecha_certificacion").hide();
        }
        if (item_status == 28 || item_status == 88 || item_status == 21) {
            $(".div_fecha_desarrollo").hide();
            $(".div_fecha_entrega_qa").hide();
            $(".div_fecha_empaquetamiento").hide();
            $(".div_fecha_certificacion").hide();
        }
        if (item_status == 33 || item_status == 51) {
            $(".div_fecha_empaquetamiento").hide();
            $(".div_fecha_certificacion").hide();
        }
        if (item_status == 89) {
            $(".div_fecha_certificacion").hide();
        }
    }, 100);
/////Fin Filtro mostrar helpdesk_items_has_fechas_estados/////

/////Inicio  mostrar estimacion_itc /////
    $('#medium').on("change", function () {
        var status_new = $(this).val();
        var status_old  = $('#item_status').val();
        if (status_new == 51) {
            $(".estimacion_itc").show();
        }else if (status_old == 51 || status_old == 33 || status_old == 89 || status_old == 90 ||
            status_old == 91 || status_old == 52 || status_old == 92 || status_old == 46) {
            $(".estimacion_itc").show();
        }else{
            $(".estimacion_itc").hide();
        }
    });
    setTimeout(function (){
        var status_old  = $('#item_status').val();
        if (status_old == 51 || status_old == 33 || status_old == 89 || status_old == 90 ||
            status_old == 91 || status_old == 52 || status_old == 92 || status_old == 46) {
            $(".estimacion_itc").show();
        }else{
            $(".estimacion_itc").hide();
        }
    }, 100);
/////Fin  mostrar estimacion_itc /////

/////Fechas filtro Reporte calidad, ANSs, General/////
   //fecha inicio de la consulta
   $('#start_date').on("change", function () {
       var fecha = ($(this).val()).split("/");
       $('#task_start_date').val(fecha[2]+fecha[1]+fecha[0]);
   });
   //fecha fin de la consulta
   $('#end_date').on("change", function () {
       var fecha = ($(this).val()).split("/");
       $('#task_end_date').val(fecha[2]+fecha[1]+fecha[0]);
   });
/////Fin Fechas filtro Reporte calidad/////

/////MD5/////
    //Transicion de estados
    $('#medium').on("change", function () {
        var status_new = $(this).val();
        var status_old  = $('#item_status').val();
        var item_calltype = $('#item_calltype').val();
        //Incidente
        if (item_calltype == 1) {
            if (status_old == 3 && status_new == 7){
                $(".MD5_hide").show();
                $("#file_md5").attr('data-md5',0);
            }else if(status_old == 5 && status_new == 7){
                var item_id = $('.item_id').val();
                TransicionSolicitudMD5(item_id);
            }else if(status_old == 3 && status_new == 3){
                var item_id = $('.item_id').val();
                TransicionSolicitudMD5(item_id);
            }else{
                $(".MD5_hide").hide();
                $("#file_md5").attr('data-md5',1);
            }
        }
        //RFC
        if (item_calltype == 3) {
            if (status_old == 89 && status_new == 90) {
                $(".MD5_hide").show();
                $("#file_md5").attr('data-md5',0);
            }else{
                $(".MD5_hide").hide();
                $("#file_md5").attr('data-md5',1);
            }
        }
    });

    //Incidente filtrados con obligacion de subir MD5
    setTimeout(function (){
        var status_old = $('#item_status').val();
        if (status_old == 3) {
            var item_id = $('.item_id').val();
            TransicionSolicitudMD5(item_id);
        }
    }, 100);

    // Validador file
    $('#file_md5').on("change", function () {
        var val = $(this).val();
        switch(val.substring(val.lastIndexOf('.') + 1).toLowerCase()){
            case 'zip': case 'md5':
                break;
            default:
                $(this).val('');
                $( ".MultiFile" ).remove();
                alert("NO es un tipo de Archivo valido");
                break;
        }
    });
/////Fin MD5/////

/////Inicio Encuesta/////
   $('#medium').on("change", function () {
        var status_new = $(this).val();
        if (status_new == 8 || status_new == 47 || status_new == 13 || status_new == 60) {
            if (confirm('¿Desea diligenciar la encuesta?')) {
                $(".encuesta").show();
                $('html,body').animate({
                    scrollTop: $(".starrr").offset().top
                }, 2000);
                $('#temp_encueta').val("1");
            }
        }else{
            $(".encuesta").hide();
            $('#temp_encueta').val("0");
        }
    });
    $( ".item_rating_observation" ).keyup(function() {
        var val = $(this).val();
        $(this).val(ltrim(val));
    });
/////Fin Encuesta/////

/////Inicio Reportes/////
    ///Cargar compania/////
    setTimeout(function (){
    var vista = $('.vistaJquery').val();
    if (vista == 4) {
        // Consultar empresa
        var access = $('.id_user_session').val();
        var datos = {access: access};

            $.ajax({
                type: 'POST',
                url: 'modules/helpdesk/controller/controller.php?f=Filter_select_compania',
                data: datos,
                dataType: 'json', // Corregido (T mayúscula)
                cache: false,
            })
            .success(function (data) {
                // CORRECCIÓN: Eliminado $.parseJSON(data)
                if (data) {
                    if (data.access == 13) {
                        // Filtrar Todos (Admin)
                        $.ajax({
                            type: 'POST',
                            url: 'modules/helpdesk/controller/controller.php?f=Select_companias',
                            dataType: 'json',
                            cache: false,
                        })
                        .success(function (data) {
                            // CORRECCIÓN: Eliminado $.parseJSON(data)
                            if (data && data.contenido) {
                                $('.change_company').html(data.contenido);
                            } else {
                                $('.change_company').html("No hay datos");
                            }
                        })
                        .error(function () {
                            console.log('Error cargando compañías');
                        });
                    } else {
                        // Filtrar por empresa específica
                        var empresa = data.access;
                        var dato = {empresa: empresa};
                        
                        $.ajax({
                            type: 'POST',
                            url: 'modules/helpdesk/controller/controller.php?f=Select_compania',
                            data: dato,
                            dataType: 'json',
                            cache: false,
                        })
                        .success(function (data) {
                            // CORRECCIÓN: Eliminado $.parseJSON(data)
                            if (data && data.contenido) {
                                $('.change_company').html(data.contenido);
                            } else {
                                $('.change_company').html("No hay datos");
                            }
                        })
                        .error(function () {
                            console.log('Error cargando empresa');
                        });
                    }
                }
            })
            .error(function (hrx, ajaxOptions, throwError) {
            console.log('Error en Filter_select_compania');
            });
        }
    }, 200);
    //cambio a inactivos
    $('#inactivos').on("click", function () {
        if ($("#inactivos").attr('checked')) {
            $(this).val("1");
        }
        else{
            $(this).val("0");
        }
    });

    /*$('#btnExport').on("click", function (e) {
        window.open('data:application/vnd.ms-excel,' + encodeURIComponent($('#export_report_excel').html()));
        e.preventDefault();
    });*/

    ///Generar Excel///
    $('#btnExport').on("click", function (e) {
        var name = $(this).attr('data-name')
        var dt = new Date();
        var day = dt.getDate();
        var month = dt.getMonth() + 1;
        var year = dt.getFullYear();
        var hour = dt.getHours();
        var mins = dt.getMinutes();
        var postfix = year + "" + month + "" +  day + "_" + hour + mins;
        var a = document.createElement('a');
        var data_type = 'data:application/vnd.ms-excel';
        var table_div = document.getElementById('export_report_excel');
        var table_html = table_div.outerHTML.replace(/ /g, '%20');
        a.href = data_type + ', ' + table_html;
        a.download = name + "_" + postfix + '.xls';
        a.click();
        e.preventDefault();
    });

    ///Consulta Reporte Encuesta///
    $('#consult_rep_encuesta').on("click", function () {
        //activar loading
        $(".modal_change").css('display','block');

        var periodo_inicial = $(" #periodo_inicial ").val();
        var periodo_final = $(" #periodo_final ").val();
        var compania = $(" #compania ").val();
        var tipo_solicitud = $(" #tipo_solicitud ").val();

        var datos={
            periodo_inicial:periodo_inicial,
            periodo_final:periodo_final,
            compania:compania,
            tipo_solicitud:tipo_solicitud
        }

        $.ajax({
                type: 'POST',
                url: 'modules/helpdesk/controller/controller.php?f=Select_reporte_encuesta',
                data: datos,
                datatype: 'json',
                cache: false,
            })
            .success(function (data) {
                var data = $.parseJSON(data);
                    if (data) {
                        $('#reporte_encuesta_tabla').html(data.contenido);
                        $('#export_report_excel').html(data.contenidoExcel);
                        //desactivar loading
                        $(".modal_change").css('display','none');
                        $('#show_button_excel').show();
                    }else{
                        $('#reporte_versionamiento_tabla').html("No hay datos");
                        //desactivar loading
                        $(".modal_change").css('display','none');
                    };
            })
            .error(function (hrx, ajaxOptions, throwError) {
               console.log('Error');
            });

    });

    ///Consulta Reporte Versionamiento///
    $('#consult_rep_vers').on("click", function () {
        //activar loading
        $(".modal_change").css('display','block');

        var periodo_inicial = $(" #periodo_inicial ").val();
        var periodo_final = $(" #periodo_final ").val();
        var compania = $(" #compania ").val();
        var tipo_solicitud = $(" #tipo_solicitud ").val();
        var inactivos = $(" #inactivos ").val();

        var datos={
            periodo_inicial:periodo_inicial,
            periodo_final:periodo_final,
            compania:compania,
            tipo_solicitud:tipo_solicitud,
            inactivos:inactivos
        }

        $.ajax({
                type: 'POST',
                url: 'modules/helpdesk/controller/controller.php?f=Select_reporte_versionamiento',
                data: datos,
                datatype: 'json',
                cache: false,
            })
            .success(function (data) {
                var data = $.parseJSON(data);
                    if (data) {
                        $('#reporte_versionamiento_tabla').html(data.contenido);
                        $('#export_report_excel').html(data.contenidoExcel);
                        //desactivar loading
                        $(".modal_change").css('display','none');
                        $('#show_button_excel').show();
                    }else{
                        $('#reporte_versionamiento_tabla').html("No hay datos");
                        //desactivar loading
                        $(".modal_change").css('display','none');
                    };
            })
            .error(function (hrx, ajaxOptions, throwError) {
               console.log('Error');
            });

    });

    ///Consulta lista zip///
    $('#reporte_versionamiento_tabla').on('click','.loading_zip',function(e){
        //activar loading
        $(".modal_change").css('display','block');
        var item_id = $(this).attr('data-id')
        var datos={ item_id:item_id }
        $.ajax({
                type: 'POST',
                url: 'modules/helpdesk/controller/controller.php?f=Select_zip_reporte_versionamiento',
                data: datos,
                datatype: 'json',
                cache: false,
            })
            .success(function (data) {
                var data = $.parseJSON(data);
                    if (data) {
                        $('.show_zip_'+item_id).html(data.contenido);
                        //desactivar loading
                        $(".modal_change").css('display','none');
                        $('.loading_zip_'+item_id).hide();
                    }else{
                        $('.show_zip_'+item_id).html("No hay datos");
                        //desactivar loading
                        $(".modal_change").css('display','none');
                        $('.loading_zip_'+item_id).hide();
                    };
            })
            .error(function (hrx, ajaxOptions, throwError) {
               console.log('Error');
            });
    });

    ///Consulta comentarios///
    $('#reporte_versionamiento_tabla').on('click','.loading_commit',function(e){
        //activar loading
        $(".modal_change").css('display','block');
        var item_id = $(this).attr('data-id')
        var datos={ item_id:item_id }
        $.ajax({
                type: 'POST',
                url: 'modules/helpdesk/controller/controller.php?f=Select_commit_reporte_versionamiento',
                data: datos,
                datatype: 'json',
                cache: false,
            })
            .success(function (data) {
                var data = $.parseJSON(data);
                    if (data) {
                        $('.show_commit_'+item_id).html(data.contenido);
                        //desactivar loading
                        $(".modal_change").css('display','none');
                        $('.loading_commit_'+item_id).hide();
                    }else{
                        $('.show_commit_'+item_id).html("No hay datos");
                        //desactivar loading
                        $(".modal_change").css('display','none');
                        $('.loading_commit_'+item_id).hide();
                    };
            })
            .error(function (hrx, ajaxOptions, throwError) {
               console.log('Error');
            });
    });

    ///Consulta Reporte Soporte///
  ///Consulta Reporte Soporte///
    setTimeout(function (){
       var vista = $('.vistaJquery').val();
       if (vista == 5) {
            var item_assigned_to = $(" #item_assigned_to ").val();
            var datos = { item_assigned_to: item_assigned_to };
            
            $.ajax({
                type: 'POST',
                url: 'modules/helpdesk/controller/controller.php?f=Select_reporte_soporte',
                data: datos,
                dataType: 'json', // Corregido: T mayúscula
                cache: false,
            })
            .success(function (data) {
                // CORRECCIÓN: Eliminada la línea $.parseJSON(data)
                // data ya es un objeto listo para usar
                if (data) {
                    $('#export_report_excel').html(data.contenidoExcel);
                    $('#show_button_excel_soporte').show();
                }
            })
            .error(function (hrx, ajaxOptions, throwError) {
               console.log('Error cargando reporte soporte');
            });
        }
    }, 100);

    ///Consulta Alto Impacto & Corporativos///
    setTimeout(function (){
       var vista = $('.vistaJquery').val();
       var pagina = getParameterByName('pagina');
       if (vista == 6) {
            var datos={ pagina:pagina }
            $(".change_logs").css('display','block');
            /*select_high_impact(datos);*/
            select_item_corporate(datos);
        }
    }, 100);

    $('.consult_high_impact').on("click", function () {
       var vista = $('.vistaJquery').val();
       var lis_item_id = $('.lis_item_id').val();
       var lis_item_company = $('.lis_item_company option:selected').val();
       var lis_item_project_id = $('.lis_item_project_id option:selected').val();
       var lis_item_status = $('.lis_item_status option:selected').val();
       var pagina = getParameterByName('pagina');
         if (vista == 6) {
            var datos={
                pagina:pagina,
                lis_item_id:lis_item_id,
                lis_item_company:lis_item_company,
                lis_item_project_id:lis_item_project_id,
                lis_item_status:lis_item_status
            }
            $(".change_logs").css('display','block');
            select_high_impact(datos);
        }
    });

    ///Consulta solicitudes corporativas///
    $('.consult_item_corporate').on("click", function () {
       var vista = $('.vistaJquery').val();
       var lis_item_id = $('.lis_item_id').val();
       var lis_item_company = $('.lis_item_company option:selected').val();
       var lis_item_project_id = $('.lis_item_project_id option:selected').val();
       var lis_item_calltype = $('.lis_item_calltype option:selected').val();
       var lis_item_status = $('.lis_item_status option:selected').val();
       var pagina = getParameterByName('pagina');
         if (vista == 6) {
            var datos={
                pagina:pagina,
                lis_item_id:lis_item_id,
                lis_item_company:lis_item_company,
                lis_item_project_id:lis_item_project_id,
                lis_item_calltype:lis_item_calltype,
                lis_item_status:lis_item_status
            }
            $(".change_logs").css('display','block');
            select_item_corporate(datos);
        }
    });

    ///Filtros de nombres de solicitudes///
    $('.lis_item_calltype').on("change", function () {
        var item_calltype = $(".lis_item_calltype option:selected").val();
        if (item_calltype != 0) {
            SelectEstadosSolicitudes(item_calltype);
        }else{
            $('.lis_item_status').html('<option value="0">Tipo Solicitud...</option>');
        }

    });

    ///Filtros de proyectos///
    $('.lis_item_company').on("change", function () {
        var item_company = $(".lis_item_company option:selected").val();
        if (item_company != 0) {
            SelectProject(item_company);
        }else{
            $('.lis_item_project_id').html('<option value="0">Proyectos...</option>');
        }

    });
////Fin Reportes /////

////Incion Compatibilidad /////
    //// agregar inputs
    $('.row').on('click','.rfc_add',function(e){
        var count = parseInt($(this).attr('data-count'));
        var i = (count + 1);
        $(this).attr('data-count',i);
        $('#count').attr('data-reload',i);
        $(".contenido").append('<tr><td align="right" width="20%" >'+i+'</td><td align="left" ><input type="text" id="input_'+i+'" name="" class="NcompatibleRFC"/></td></tr>');
    });

    //// Consultar compatibilidad
    $('.row').on('click','#consult_comp',function(e){
        //activar loading
        $(".modal_change").css('display','block');

        var count = parseInt($('.rfc_add').attr('data-count'));
        var array =[];
        if (count != 0) {
            for (var i = 0; i <= count; i++) {
                items_id = $('#input_'+ i).val();
                array [i]= items_id;
            }
        };
        var datos = {array:array}

        $.ajax({
                type: 'POST',
                url: 'modules/helpdesk/controller/controller.php?f=Select_reporte_Compatibilidad',
                data: datos,
                datatype: 'json',
                cache: false,
            })
            .success(function (data) {
                var data = $.parseJSON(data);
                    if (data) {
                        $('.reporte_Compatibilidad').html(data.contenido);
                        //desactivar loading
                        $(".modal_change").css('display','none');
                    }else{
                        $('.reporte_Compatibilidad').html("No hay datos");
                        //desactivar loading
                        $(".modal_change").css('display','none');
                    };
            })
            .error(function (hrx, ajaxOptions, throwError) {
               console.log('Error');
            });

    });
////Fin Compatibilidad /////

////Inicio lista de proyectos/////
////Inicio lista de proyectos/////
    setTimeout(function (){
        var item_company = $(".item_company_id_").val();
        var item_project_id = $("#project_id").val();
        var vista = $('.vistaJquery').val();
        
        if (vista == 4){
            var datos = {item_company:item_company, item_project_id:item_project_id }
            $.ajax({
                    type: 'POST',
                    url: 'modules/helpdesk/controller/controller.php?f=Select_project_id',
                    data: datos,
                    dataType: 'json', // Corregido a dataType
                    cache: false,
                })
                .success(function (data) {
                    // CORRECCIÓN: Eliminada la línea $.parseJSON(data)
                    // data ya es un objeto listo para usar
                    if (data) {
                        $('#item_project_id').html(data.contenido);
                    }
                })
                .error(function (hrx, ajaxOptions, throwError) {
                   console.log('Error cargando proyectos');
                });
        }
    }, 100);
    ////Fin lista de proyectos/////
////Fin lista de proyectos/////

////Inicio lista de asignados/////
////Inicio lista de asignados/////
    setTimeout(function (){
        // Recuperar valor de forma más segura (si es select)
        var item_company = $("#item_company_id").val();
        var item_assigned_to = $("#item_assigned_to").val();
        var vista = $('.vistaJquery').val();
        
        if (vista == 4){
            var datos = {item_company:item_company, item_assigned_to:item_assigned_to }
            $.ajax({
                    type: 'POST',
                    url: 'modules/helpdesk/controller/controller.php?f=Select_assigned_to',
                    data: datos,
                    dataType: 'json', // Corregido: T mayúscula (estándar)
                    cache: false,
                })
                .success(function (data) {
                    // CORRECCIÓN: Eliminada la línea $.parseJSON(data)
                    // data ya es un objeto listo para usar
                    if (data && data.contenido) {
                        $('#item_assigned_to').html(data.contenido);
                    }
                })
                .error(function (hrx, ajaxOptions, throwError) {
                   console.log('Error cargando lista de asignados');
                });
        }
    }, 100);
    ////Fin lista de asignados/////
////Fin lista de asignados/////

////Pruebas Nueva solicitud/////
/*
    $('#item_os').on("change", function () {

    });
*/

});

//Varios
    function ltrim(str){
        return str.replace(/^\s+/, "");
    }

    function getParameterByName(name) {
        name = name.replace(/[\[]/, "\\[").replace(/[\]]/, "\\]");
        var regex = new RegExp("[\\?&]" + name + "=([^&#]*)"),
        results = regex.exec(location.search);
        return results === null ? "" : decodeURIComponent(results[1].replace(/\+/g, " "));
    }

//Actualiza los impactos
    function UpdateModulosImpacto() {
        var count = (parseInt($('.modulo_add').attr('data-count')) - 1);
        var item_id = $('.item_id').val(); // Id solicitud
        var modulos = [];
        
        // Recopilar módulos seleccionados
        for (var i = 0; i <= count; i++) {
            var module_id = $('#input_' + i).val();
            if (module_id) {
                modulos.push(module_id); // Usar push es más limpio que índices manuales
            }
        }

        // Solo enviar si hay módulos y un ID válido
        if (item_id && modulos.length > 0) {
            var datos = {
                item_id: item_id,
                modulos: modulos
            };

            $.ajax({
                type: 'POST',
                url: 'modules/helpdesk/controller/controller.php?f=Update_Modulos_Impacto',
                data: datos,
                dataType: 'json', // Corregido: T mayúscula
                contentType: "application/x-www-form-urlencoded",
                cache: false,
                timeout: 60000,
                async: false
            })
            .success(function (data) {
                // CORRECCIÓN: Eliminada la línea $.parseJSON(data)
                if (data) {
                    if (data.contenido == "Exito") {
                        // Éxito silencioso o puedes agregar un console.log
                    }
                }
            })
            .error(function (hrx, ajaxOptions, throwError) {
                console.log('Error actualizando módulos de impacto');
            });
        }
    }

//Crud helpdesk_items_has_fechas_estados
    //Crud helpdesk_items_has_fechas_estados
    function CrudFechasEstados() {
        var item_id = $('.item_id').val();
        var modified_by = $('.id_user_session').val();
        var fecha_entendimiento = $('#fecha_entendimiento').val();
        var fecha_analisis = $('#fecha_analisis').val();
        var fecha_entrega_desarrollo = $('#fecha_entrega_desarrollo').val();
        var fecha_inicio_prueba_cliente = $('#fecha_inicio_prueba_cliente').val();
        var fecha_entrega_qa = $('#fecha_entrega_qa').val();
        var fecha_finalizacion_prueba = $('#fecha_finalizacion_prueba').val();
        
        var datos = {
            item_id: item_id,
            modified_by: modified_by,
            fecha_entendimiento: fecha_entendimiento,
            fecha_analisis: fecha_analisis,
            fecha_entrega_desarrollo: fecha_entrega_desarrollo,
            fecha_inicio_prueba_cliente: fecha_inicio_prueba_cliente,
            fecha_entrega_qa: fecha_entrega_qa,
            fecha_finalizacion_prueba: fecha_finalizacion_prueba
        };

        $.ajax({
            type: 'POST',
            url: 'modules/helpdesk/controller/controller.php?f=Crud_Fechas_Estados',
            data: datos,
            dataType: 'json', // Corregido: T mayúscula
            contentType: "application/x-www-form-urlencoded",
            cache: false,
            timeout: 60000,
            async: false
        })
        .success(function (data) {
            // CORRECCIÓN: Eliminada la línea $.parseJSON(data)
            if (data) {
                if (data.contenido == "Exito") {  
                    // Éxito
                }
            }
        })
        .error(function (hrx, ajaxOptions, throwError) {
        console.log('Error al guardar fechas');
        });
    }

//Crud campos de estimacion de itc
    
//Crud campos de estimacion de itc
    function EstimacionItc() {
        var item_id = $('.item_id').val();
        var fullaccess = $('.fullaccess').val();
        var item_estimacion_consultoria = $('#item_estimacion_consultoria').val();
        var item_estimacion_core = $('#item_estimacion_core').val();
        var item_estimacion_web = $('#item_estimacion_web').val();
        
        var datos = {
            item_id: item_id,
            fullaccess: fullaccess,
            item_estimacion_consultoria: item_estimacion_consultoria,
            item_estimacion_core: item_estimacion_core,
            item_estimacion_web: item_estimacion_web
        };

        $.ajax({
            type: 'POST',
            url: 'modules/helpdesk/controller/controller.php?f=Update_helpdesk_items_estimacion_itc',
            data: datos,
            dataType: 'json', // Corregido: T mayúscula
            contentType: "application/x-www-form-urlencoded",
            cache: false,
            timeout: 60000,
            async: false,
        })
        .success(function (data) {
            // CORRECCIÓN: Eliminada la línea $.parseJSON(data)
            if (data) {
                if (data.contenido == "Exito") {  
                    // Éxito silencioso
                }
            }
        })
        .error(function (hrx, ajaxOptions, throwError) {
        console.log('Error guardando estimación ITC');
        });
    }   
//Update fecha estimado
  //Update fecha estimado
    function UpdateFechasEstimado() {
        var item_id = $('.item_id').val();
        var estimated_date = $('#estimated_date').val();
        var datos = {item_id:item_id, estimated_date:estimated_date}
        
        $.ajax({
            type: 'POST',
            url: 'modules/helpdesk/controller/controller.php?f=Update_Fecha_Estimado',
            data: datos,
            dataType: 'json', // Corregido: T mayúscula
            contentType: "application/x-www-form-urlencoded",
            cache: false,
            timeout: 60000,
            async: false,
        })
        .success(function (data) {
            // CORRECCIÓN: Eliminada la línea $.parseJSON(data)
            if (data) {
                // Éxito silencioso
            }
        })
        .error(function (hrx, ajaxOptions, throwError) {
        console.log('Error actualizando fecha estimada');
        });
    }

//Verifica disponibilidad de transicion
    function TransicionSolicitudMD5(item_id) {
        if (item_id) {
            var datos={item_id:item_id}
            $.ajax({
                type: 'POST',
                url: 'modules/helpdesk/controller/controller.php?f=transicion_solicitud_MD5',
                data: datos,
                datatype: 'json',
                cache: false,
            })
            .success(function (data) {
                var data = $.parseJSON(data);
                    if (data) {
                        if (data.contenido) {
                            if (data.contenido == 1) {
                                $(".MD5_hide").show();
                            }
                        }
                    };
            })
            .error(function (hrx, ajaxOptions, throwError) {
               console.log('Error');
            });
        }
    }

//Insertar Datos de encuesta tras cerrar incidente
    //Insertar Datos de encuesta tras cerrar incidente
    function InsertEncuesta() {
        var item_id = $('.item_id').val(); //Id solicitud
        var item_rating_calidad = $('#item_rating_calidad').val(); //Pregunta 1
        var item_rating_oportunidad = $('#item_rating_oportunidad').val(); //Pregunta 2
        var item_rating_actitud = $('#item_rating_actitud').val(); //Pregunta 3
        
        // Validar si hay opción seleccionada en radio button
        var item_rating_expectativas = $('input:radio[name=item_rating_expectativas]:checked').val(); 
        if (!item_rating_expectativas) item_rating_expectativas = '';
        
        var item_rating_observation = $('.item_rating_observation').val(); //Observacion
        
        var datos = {
            item_id: item_id,
            item_rating_calidad: item_rating_calidad,
            item_rating_oportunidad: item_rating_oportunidad,
            item_rating_actitud: item_rating_actitud,
            item_rating_expectativas: item_rating_expectativas,
            item_rating_observation: item_rating_observation
        };

        $.ajax({
            type: 'POST',
            url: 'modules/helpdesk/controller/controller.php?f=Update_helpdesk_items_Encuesta',
            data: datos,
            dataType: 'json', // Corregido: T mayúscula
            contentType: "application/x-www-form-urlencoded",
            cache: false,
            timeout: 60000,
            async: false
        })
        .success(function (data) {
            // CORRECCIÓN: Eliminada la línea $.parseJSON(data)
            if (data) {
                if (data.contenido == "Exito") {  
                    // Éxito silencioso
                }
            }
        })
        .error(function (hrx, ajaxOptions, throwError) {
            console.log('Error guardando encuesta');
        });
    }

    //Verificacion de campos al crear nueva solicitud addedit
    function submitItmsg(obj, curSubmitBtnValue, f, msg){
        var item_id = $("#item_id").val();
        if (!item_id){
            if ( f.item_title.value.length < 1 ) {
                if( msg.length == 0) {
                    obj.disabled = false;
                    obj.value = curSubmitBtnValue;
                    f.item_title.focus();
                }
              msg += "<p>*Titulo</p>";
            }
        }
        /*Verificar en la BD associated_incident*/
        var a = $('input:radio[name=associated_incident]:checked').val();
        if($(".associated_incident").is(':checked')) {
            if (a=='si') {
                if (f.item_associated_inceidente) {
                    if(!f.item_associated_inceidente.value){
                        obj.disabled = false;
                        obj.value = curSubmitBtnValue;
                        f.item_associated_inceidente.focus();
                    msg += "<p>*Incidente Asociado (Reincidencia)</p>";
                    }
                }
            }
        }
        /*Verificar en la BD associated_RFC*/
        var a = $('input:radio[name=iaRFCchose]:checked').val();
        if($(".iaRFCchose").is(':checked')) {
            if (a=='yes') {
                if (f.item_associated_RFC) {
                    if(!f.item_associated_RFC.value){
                        obj.disabled = false;
                        obj.value = curSubmitBtnValue;
                        f.item_associated_RFC.focus();
                    msg += "<p>*RFC asociado</p>";
                    }
                }
            }
        }

        var id_company = $(".item_company_id_").val();
        if (id_company == 14 ) {
            if (f.file_md5) {
                if(f.file_md5.value == 0){
                    obj.disabled = false;
                    obj.value = curSubmitBtnValue;
                    f.file_md5.focus();
                }
                msg += "<p>*adjunto_md5</p>";
            }
        };

        if( f.ipr.selectedIndex == 0 ) {
          if( msg.length == 0) {
            obj.disabled = false;
            obj.value = curSubmitBtnValue;
              f.ipr.focus();
          }
        msg += "<p>*Urgencia</p>";
        }

        if( f.isv.selectedIndex == 0 ) {
          if( msg.length == 0) {
            obj.disabled = false;
            obj.value = curSubmitBtnValue;
              f.isv.focus();
          }
        msg += "<p>*Impacto</p>";
        }

        var itemProjIdx = f.item_project_id.selectedIndex;
        if( f.item_project_id.options[itemProjIdx].value == '' || f.item_project_id.options[itemProjIdx].value == null || f.item_project_id.options[itemProjIdx].value == 0 ) {
            if( msg.length == 0) {
                obj.disabled = false;
                obj.value = curSubmitBtnValue;
                f.item_project_id.focus();
            }
            msg += "<p>*Proyecto</p>";
        }

        if( f.item_summary.value.length < 1 ) {
            if( msg.length == 0) {
                obj.disabled = false;
                obj.value = curSubmitBtnValue;
                f.item_summary.focus();
            }
            msg += "<p>*Resumen</p>";
        }

        var itemProjIdx = f.ios.selectedIndex;
        if( f.ios.options[itemProjIdx].value == '' || f.ios.options[itemProjIdx].value == null || f.ios.options[itemProjIdx].value == 1 ) {
            if( msg.length == 0) {
                obj.disabled = false;
                obj.value = curSubmitBtnValue;
                f.ios.focus();
            }
            msg += "<p>*Modulo</p>";
        }

        var fullaccess= $("#fullaccess").val();
        var item_calltype= $("#item_calltype").val();
        if(fullaccess) {
            if (item_calltype == 1 || item_calltype == 3) {
                if(f.ist.value == 5 || f.ist.value == 33){
                    if( f.item_description_change.value.length < 1 ) {
                        if( msg.length == 0) {
                            obj.disabled = false;
                            obj.value = curSubmitBtnValue;
                            f.item_description_change.focus();
                        }
                        msg += "<p>*Descripción del Error</p>";
                    }

                    if( f.item_suggested_tests.value.length < 1 ) {
                        if( msg.length == 0) {
                            obj.disabled = false;
                            obj.value = curSubmitBtnValue;
                            f.item_suggested_tests.focus();
                        }
                        msg += "<p>*Pruebas Sugeridas</p>";
                    }
                }

                if(f.ist.value == 7 ){
                    if( f.item_errortype.value == 0 ) {
                        if( msg.length == 0) {
                            obj.disabled = false;
                            obj.value = curSubmitBtnValue;
                            f.item_suggested_tests.focus();
                        }
                        msg += "<p>*Tipo Error</p>";
                    }

                    if( f.item_solutiontype.value == 0 ) {
                        if( msg.length == 0) {
                            obj.disabled = false;
                            obj.value = curSubmitBtnValue;
                            f.item_suggested_tests.focus();
                        }
                        msg += "<p>*Tipo de Solución</p>";
                    }
                }

                if(f.ist.value == 3 || f.ist.value == 5 || f.ist.value == 7 || f.ist.value == 51 || f.ist.value == 33 || f.ist.value == 89 || f.ist.value == 91 || f.ist.value == 52 || f.ist.value == 92 || f.ist.value == 46){
                    if(f.item_technical_contact.value == 0){
                        if( msg.length == 0) {
                            obj.disabled = false;
                            obj.value = curSubmitBtnValue;
                            f.item_technical_contact.focus();
                        }
                        msg += "<p>*Resp. Técnico Service Desk</p>";
                    }
                }

                if(f.ist.value == 5 || f.ist.value == 7 || f.ist.value == 33 || f.ist.value == 89 || f.ist.value == 91 || f.ist.value == 52 || f.ist.value == 92 || f.ist.value == 46){
                    if(f.item_service_contact.value == 0){
                        if( msg.length == 0) {
                            obj.disabled = false;
                            obj.value = curSubmitBtnValue;
                            f.item_service_contact.focus();
                        }
                        msg += "<p>*Resp. Funcional Service Desk</p>";
                    }
                }

            }
        }
        if( msg.length > 0) {
            var msg = "Campos Obligatorios! Verifique:".concat("<div class='error-msg'>").concat(msg.trim()).concat("</div>");
            $('.AddTextPopup').html(msg);
            $('#popup1').toggle('show');
            $('#popup1fade').toggle('show');
            $(".PopupButton").focus();
        } else {
            f.submit();
            $(".modal_change").css('display','block');
        }
    }

    function rfcAsoci() {
        var item_associated_RFC= $("#item_associated_RFC").val();
        var isCheked;
        var elements = document.getElementsByName('iaRFCchose');
        for (i=0;i<elements.length;i++) {
            if(elements[i].checked) {
                isCheked = elements[i].value;
            }
        }
        if (isCheked == "yes"){
            if (item_associated_RFC > 0){
                 $.ajax({
                    type: 'POST',
                    url: "modules/helpdesk/controller/controller.php?f=Verificar_RFC_Asociado",
                    data: ({ "associatedrfc" : document.getElementById("item_associated_RFC").value,
                          "itemCompany" :  document.getElementById("item_company_id").value}),
                    datatype: 'json',
                    cache: false,
                })
                .success(function (data) {
                    var data = $.parseJSON(data);
                    var f = document.frmHelpDeskItem;
                    var msg = '';
                    obj = document.getElementById('submitBtn');
                    curSubmitBtnValue = obj.value;
                    if (data) {
                        //console.log(data.contenido);
                    }else{
                        $("#item_associated_RFC").focus();
                        $("#item_associated_RFC").css("background-color", "pink");
                        //alert("Error, No se pudo verificar el RFC asociado.");
                        msg += "<p>Error, No se pude asociar RFC.";
                    }
                    submitItmsg(obj, curSubmitBtnValue, f, msg);
                })
                .error(function (hrx, ajaxOptions, throwError) {
                  alert("Error, No se pudo verificar el RFC asociado.");
                });
            } else {
                $("#item_associated_RFC").focus();
            }

        } else if (isCheked == "no"){
            document.getElementById('item_associated_RFC').value = "";
        } else {
            $("#item_associated_RFC").focus();
            alert('Seleccione una opcion para el campo RFC asociado');
        }
    }

    function incidenteAsoci() {
        var incidente_id= $('.item_associated_inceidente').val();
        var company_id = $(".item_company_id option:selected" ).val();
        if (incidente_id) {
            if (company_id) {
                var datos={incidente_id:incidente_id, company_id:company_id}
                $.ajax({
                    type: 'POST',
                    url: 'modules/helpdesk/controller/controller.php?f=Verificar_Incidente_Asociado',
                    data: datos,
                    datatype: 'json',
                    cache: false,
                })
                .success(function (data) {
                    var data = $.parseJSON(data);
                    var f = document.frmHelpDeskItem;
                    var msg = '';
                    obj = document.getElementById('submitBtn');
                    curSubmitBtnValue = obj.value;
                    if (data) {
                    //console.log(data.contenido);
                    }else{
                        $("#item_associated_RFC").focus();
                        $("#item_associated_RFC").css("background-color", "pink");
                        //alert("Error, No se pudo verificar el RFC asociado.");
                        msg += "<p>Error, No se pude asociar Incidente.";
                    }
                    submitItmsg(obj, curSubmitBtnValue, f, msg);
                })
                .error(function (hrx, ajaxOptions, throwError) {
                  console.log('Error');
                });
            }else {
                alert('Error, Selecione una Empresa');
                return false;
            }
        }
    }

    /*ENvio de correos*/
    //Envio De E-mail por cada Registro nuevo
    // Envio De E-mail por cada Registro nuevo
    function SendEmailNewRegistry() {
        var item_id = $('.item_id').val();
        var correos = $('.email_userAll').val();
        var datos = {item_id:item_id, correos:correos}

        $.ajax({
            type: 'POST',
            url: 'modules/helpdesk/controller/controller.php?f=New_Registry',
            data: datos,
            dataType: 'json', // Corregido: T mayúscula
            contentType: "application/x-www-form-urlencoded",
            cache: false,
            timeout: 60000,
            async: false,
        })
        .success(function (data) {
            // CORRECCIÓN: Eliminada la línea $.parseJSON(data)
            if (data) {
                console.log(data);
            }
        })
        .error(function (hrx, ajaxOptions, throwError) {
        console.log('Error enviando notificación de nuevo registro');
        });
    }

    //Envio De E-mail Para la generacion de version BOGOTA
    function SendEmailNewVersion() {
    var item_id = $('.item_id').val();
    var datos = { item_id: item_id };

    $.ajax({
        type: 'POST',
        url: 'modules/helpdesk/controller/controller.php?f=New_Version',
        data: datos,
        dataType: 'json', // <-- OJO: dataType (T mayúscula)
        contentType: 'application/x-www-form-urlencoded; charset=UTF-8',
        cache: false,
        timeout: 60000,
        async: true // recomendado
    })
    .done(function (data) {
        // ya es JSON (objeto)
        console.log('Respuesta JSON:', data);
    })
    .fail(function (xhr, textStatus, errorThrown) {
        console.log('AJAX fail:', textStatus, errorThrown);
        console.log('HTTP:', xhr.status);
        console.log('RAW response (primeros 500):', (xhr.responseText || '').slice(0, 500));
    });
    }


    //lista de companias
    function SelectCompanias() {
            $.ajax({
                type: 'POST',
                url: 'modules/helpdesk/controller/controller.php?f=Select_companias',
                datatype: 'json',
                contentType: "application/x-www-form-urlencoded",
                cache: false,
                timeout: 60000,
                async: false,
            })
            .success(function (data) {
                var data = $.parseJSON(data);
                if (data.contenido) {
                     $('.lis_item_company').html(data.contenido);
                }
            })
            .error(function (hrx, ajaxOptions, throwError) {
               console.log('Error');
            });
    }

    //Lista proyectos
    function SelectProject(item_company) {
        var datos = { item_company: item_company };

        $.ajax({
            type: 'POST',
            url: 'modules/helpdesk/controller/controller.php?f=Select_project',
            data: datos,
            dataType: 'json', // <-- importante, con T mayúscula
            contentType: "application/x-www-form-urlencoded",
            cache: false,
            timeout: 60000,
            async: false
        })
        .success(function (data) {
            // data ya viene como objeto JSON
            if (data && data.contenido) {
                $('.lis_item_project_id').html(data.contenido);
            }
        })
        .error(function (hrx, ajaxOptions, throwError) {
            console.log('Error');
        });
    }



    //lista de nombre de estados
    function SelectEstadosSolicitudes(lis_item_calltype) {
        var datos = {lis_item_calltype:lis_item_calltype}
            $.ajax({
                type: 'POST',
                url: 'modules/helpdesk/controller/controller.php?f=Select_estados_solicitudes',
                data: datos,
                datatype: 'json',
                contentType: "application/x-www-form-urlencoded",
                cache: false,
                timeout: 60000,
                async: false,
            })
            .success(function (data) {
                var data = $.parseJSON(data);
                if (data.contenido) {
                    $('.lis_item_status').html(data.contenido);
                }
            })
            .error(function (hrx, ajaxOptions, throwError) {
               console.log('Error');
            });
    }

    //lista de nombre de incidentes de alto impacto
    function select_high_impact(datos) {
        $.ajax({
            type: 'POST',
            url: 'modules/helpdesk/controller/controller.php?f=vw_idx_high_impact',
            data: datos,
            datatype: 'json',
            cache: false,
        })
        .success(function (data) {
            var data = $.parseJSON(data);
                if (data) {
                    $(".change_logs").css('display','none');
                    $('#vw_idx_high_impact_contenido').html(data.contenido);
                    $('#vw_idx_high_impact_contenido_enlace').html(data.contenido_enlaces);
                }
        })
        .error(function (hrx, ajaxOptions, throwError) {
           console.log('Error');
        });
    }

    //lista de solicitudes coorporativas
    function select_item_corporate(datos) {
        $.ajax({
            type: 'POST',
            url: 'modules/helpdesk/controller/controller.php?f=vw_idx_corporate',
            data: datos,
            datatype: 'json',
            cache: false,
        })
        .success(function (data) {
            var data = $.parseJSON(data);
                if (data) {
                    $(".change_logs").css('display','none');
                    $('#vw_idx_corporate_contenido').html(data.contenido);
                    $('#vw_idx_corporate_contenido_enlace').html(data.contenido_enlaces);
                }
        })
        .error(function (hrx, ajaxOptions, throwError) {
           console.log('Error');
        });
    }

    //Update item_corporativos
    function UpdateItemCorporativos() {
        var item_id = $('.item_id').val();
        var item_corporativos = $('input:radio[name=item_corporativos]:checked').val();
        if($(".item_corporativos").is(':checked')) {
            var datos = {item_id:item_id, item_corporativos:item_corporativos}
            $.ajax({
                type: 'POST',
                url: 'modules/helpdesk/controller/controller.php?f=Update_item_corporativos',
                data: datos,
                datatype: 'json',
                contentType: "application/x-www-form-urlencoded",
                cache: false,
                timeout: 60000,
                async: false,
            })
            .success(function (data) {
                var data = $.parseJSON(data);
                if (data) { }
            })
            .error(function (hrx, ajaxOptions, throwError) {
               console.log('Error');
            });
        }
    }

//Actualiza los Campos Nuevos de impactos Control ITC
   /* funcion ejemplo pata enviar array
   function UpdateInputsModulosImpacto() {
        var count = (parseInt($('#count_impact').attr('data-count')));
        var modulos =[];
        if (count != 0) {
            for (var i = 0; i <= count; i++) {
                modulos [i]= {items_id:$('#items_justified_'+ i).attr('data-iditemjustified'), items_accept:$('input:radio[name="items_accept_'+i+'"]:checked').val(), items_justified:$('#items_justified_'+ i).val()};
            }
        };
        var datos = {modulos:modulos}
            $.ajax({
                type: 'POST',
                url: 'modules/helpdesk/controller/controller.php?f=Update_Modulos_Impacto_id',
                data: datos,
                datatype: 'json',
                contentType: "application/x-www-form-urlencoded",
                cache: false,
                timeout: 60000,
                async: false,
            })
            .success(function (data) {
                var data = $.parseJSON(data);
                if (data) {
                    if (data.contenido=="Exito") {
                        console.log(data.contenido);
                    }
                }
            })
            .error(function (hrx, ajaxOptions, throwError) {
               console.log('Error');
            });
    }
*/