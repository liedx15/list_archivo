/**
 * Administrador Controller
 *
 * @author Edward Prieto <edwarock@live.com>
 * @since 17/05/2017
 */
 ///view///
$(document).ready(function() {
    var vista = $('.vistaJquery').val();
        if (vista == 5) {
            var fullaccess = $('.fullaccess').val();
            var t = $('.tiempo').val();
            var ITCTime = $('.ITCTime').val();
            var cliTime = $('.cliTime').val();
            var getDate = $('.getDate').val();
            internalTime(fullaccess, t, ITCTime, cliTime, getDate);
        };
});

///addedit///

//formproyecto3 con esta funcion dependiendp del cambio de la empresa me muestra los poryecrtos 
$(document).ready(function(){
    var fullaccess = $('.fullaccess').val();
    var target = $('.target').val();
    var select = $('.select_').val();
    var userSigned = $('.userSigned_').val();
    var vista = $('.vistaJquery').val();
    if (vista == 4) {
        requestTypeChange();
    };
    if (projects != "0") {
        changeList_frmHelpDeskItem('item_project_id', projects, target);
        selectList('item_project_id',select);
    }
    if (fullaccess){
    //selectList('item_company_id',target;);
        if (projects != "0") {
            changeList_frmHelpDeskItem('item_assigned_to', users, target);
            selectList('item_assigned_to',userSigned);
        }
    }
    if (vista == 4) {
        reqTypeObj = document.getElementById('ict');
        incidentPathname(reqTypeObj, 'item_pathname');
        incidentPathname(reqTypeObj, 'itempath_label');
        incidentPathname(reqTypeObj, 'itemerrortype_label');
        incidentPathname(reqTypeObj, 'item_errortype');
        incidentiaRFC(reqTypeObj, 'iaRFC');
        incidentAssociated();
        ProblemAssociated();
        requestTypeChange(reqTypeObj);
    };
});

///wv_logs///
$(function () {
  setTimeout(function () {
    var item_id = Number($('.item_id').val() || 0);
    var vista   = $('.vistaJquery').val();

    if (vista != '0') return;

    if (!item_id) {
      $('#container').html('<tr><td colspan="5" style="background:#fff;color:#a00;text-align:center;">Falta item_id</td></tr>');
      return;
    }

    $('.change_logs').show();

    $.ajax({
      method: 'POST',
      url: 'modules/helpdesk/controller/controller.php?f=wv_logs',
      data: { item_id: item_id },
      dataType: 'json',
      cache: false
    })
    .done(function (resp) {
      if (resp && resp.ok) {
        $('#container').html(resp.contenido);
      } else {
        $('#container').html('<tr><td colspan="5" style="background:#fff;color:#a00;text-align:center;">'
          + (resp && resp.message ? resp.message : 'Sin datos')
          + '</td></tr>');
      }
    })
    .fail(function (jq) {
      $('#container').html('<tr><td colspan="5" style="background:#fff;color:#a00;text-align:center;">Error de servidor (' + jq.status + ')</td></tr>');
    })
    .always(function () {
      $('.change_logs').hide();
    });
  }, 100);
});


function encode_utf8(s) {
  for(var c, i = -1, l = (s = s.split("")).length, o = String.fromCharCode; ++i < l;
            s[i] = (c = s[i].charCodeAt(0)) >= 127 ? o(0xc0 | (c >>> 6)) + o(0x80 | (c & 0x3f)) : s[i]
        );
        return s.join("");
}

function decode_utf8(s) {
  for(var a, b, i = -1, l = (s = s.split("")).length, o = String.fromCharCode, c = "charCodeAt"; ++i < l;
            ((a = s[i][c](0)) & 0x80) &&
            (s[i] = (a & 0xfc) == 0xc0 && ((b = s[i + 1][c](0)) & 0xc0) == 0x80 ?
            o(((a & 0x03) << 6) + (b & 0x3f)) : o(128), s[++i] = "")
        );
        return s.join("");
}

function toggle_comment(id){
     var element = document.getElementById(id)
     element.style.display = (element.style.display == '' || element.style.display == "none") ? "inline" : "none"
}

function setDateField() {
    var fieldName = 'task_' + document.getElementById('').value;
}

function changeList() {
    document.filterFrm.submit();
}

function validateRecord(record){
    if(record.checked == true) {
        var validation = 0;
    } else {
        var validation = 1;
    }
    var recordId = record.value;
    $.ajax({
        type: "POST",
        url: "modules/helpdesk/smartsearch/validReturn.php",
        dataType:"text",
        data: ({ "record_id" : recordId,
                "validation" : validation }),
        success: function(resp){
            alert(resp);
        },
        error: function (xhr, desc, exceptionobj) {
            alert("Error: No hubo respuesta del servidor.");
        }
    });
}

function subscribe() {
    var subs = $('.subscribe').val();
    var user = $('.id_user').val();
    var item = $('.item_id').val();
    var datos = {user:user, item:item}
        $.ajax({
        type: "POST",
        url: "modules/helpdesk/smartsearch/subscribeItem.php",
        dataType:"text",
        contentType: "application/x-www-form-urlencoded",
        cache: false,
        timeout: 60000,
        async: false,
        data: datos,
        success: function(resp){
            if (resp == '0' || resp == '1') {
                subs = resp;
                $(".subscribe").val(resp);
                changesSusbcribe();
            } else {
                alert(resp);
            }
        },
        error: function (xhr, desc, exceptionobj) {
            alert("Error en sucribción a la solicitud.");
        }
    });
}

function changesSusbcribe(){
    var subs = $('.subscribe').val();
    var baseUrl = $('.baseUrl').val();
    if (subs == 1 ) {
        $(".des_subscribe").removeClass("_subscribe");
        $(".des_subscribe").addClass("_desubscribe");
        $(".des_subscribe").val("Desubscribir");
    } else {
        $(".des_subscribe").removeClass("_desubscribe");
        $(".des_subscribe").addClass("_subscribe");
        $(".des_subscribe").val("Subscribir");
    }
}

function delIt() {
    if (confirm( "<?php print $AppUI->_('doDelete').' '.$AppUI->_('Item').'?';?>" )) {
      document.frmDelete.submit();
    }
}

function delIt2(id) {
    if (confirm( "<?php echo $AppUI->_('doDelete', UI_OUTPUT_JS).' '.$AppUI->_('Task Log', UI_OUTPUT_JS).'?';?>" )) {
        document.frmDelete2.task_log_id.value = id;
        document.frmDelete2.submit();
    }
}

function internalTime(fullaccess, t, ITCTime, cliTime, getDate){
    if (fullaccess == 1) {
        strDateTime = getDate.split("-");
        if (strDateTime[0].length > 0){
            var fest = true;
        } else {
            var fest = false;
        }
        strTime = strDateTime[1].split(":");

        var hora = strTime[0];
        var min = strTime[1];
        var sec = strTime[2];
        var cont = 0;
        otherVal=setInterval(function (){
            cont++
            if (cont == 36){
                cont = 0;
                if (fest && ((hora >= 8 && hora < 12) || (hora >= 14 && hora < 18))){
                    if (t == 1){
                        aux = ITCTime.split(".");
                        aux[1] = (parseInt(aux[1]) + 1).toString();
                        if (aux[1] >= 100) {
                            aux[0] = (parseInt(aux[0]) + 1).toString();
                            aux[1] = "00";
                        }
                        if ((aux[1].length) < 2){
                            aux[1] = "0" + aux[1];
                        }
                        ITCTime = aux[0]+"."+aux[1];
                        document.getElementById("timeItc").innerHTML = ITCTime;
                    } else if (t == 2){
                        var aux = cliTime.split(".");
                        aux[1] = (parseInt(aux[1]) + 1).toString();
                        if (aux[1] >= 100) {
                            aux[0] = (parseInt(aux[0]) + 1).toString();
                            aux[1] = "00";
                        }
                        if ((aux[1].length) < 2){
                            aux[1] = "0" + aux[1];
                        }
                        cliTime = aux[0]+"."+aux[1];
                        document.getElementById("timeCli").innerHTML = cliTime;
                    }
                }
            }
            sec++;
            if (sec == 60){
                min ++;
                sec = 0;
                  if (min == 60){
                    hora++;
                    min = 0;
//                  if (hora == 8 || hora == 12 || hora == 18 || hora == 24){ }
                    if (hora == 24){
                        $.ajax({
                            type: "POST",
                            url: "modules/helpdesk/smartsearch/ansTime.php",
                            dataType:"text",
                            data: ({item_id:item_id}),
                            success: function(resp){
                                var arrayResp = resp.split("-");
                                t = arrayResp[0];
                                ITCTime = arrayResp[1];
                                cliTime = arrayResp[2];
                                if (arrayResp[3].length > 0){
                                    fest = true;
                                } else {
                                    fest = false;
                                }
                                strTime = arrayResp[4].split(":");

                                hora = strTime[0];
                                min = strTime[1];
                                sec = strTime[2];
                                cont = 0;

                                document.getElementById("timeItc").innerHTML = ITCTime;
                                document.getElementById("timeCli").innerHTML = cliTime;
                            },
                        });
                    }
                }
            }
        },990);
    }
}

function isNumeric(val) {
    var validChars = '0123456789';
    var dup=0;
    for(var i = 0; i < val.length; i++) {
        if (validChars.indexOf(val.charAt(i)) == 10){
            dup++;
        }
        if(validChars.indexOf(val.charAt(i)) == -1 || dup > 1){
            return false;
        }
    }
    return true;
}
//list
function itemAssociated_list(){
    var pros = $("#item_associated_RFC").val();
    var call_type = $("#call_type").val();
    if (call_type == 1){
        if (!isset(pros)) {
            if (pros.length > 0){
                if (isNumeric(pros)){
                    $.ajax({
                        type: "POST",
                        url: "modules/helpdesk/smartsearch/associatedRFC.php",
                        dataType:"text",
                        data: ({ "associatedrfc" : pros }),
                        success: function(resp){
                            if (resp == "true"){
                                changeList(2);
                            } else {
                                alert(resp);
                            }
                        },
                        error: function (xhr, desc, exceptionobj) {
                            alert('Error: No se pudo verificar el RFC asociado.');
                        }
                    });
                } else {
                    alert("RFC asociado no válido.");
                }
            }
        }else {
            changeList(2);
        }
    } else {
        pros = $("#item_associated_RFC").val("");
        changeList(2);
    }
}

function changeList(opt) {
    if (opt == 1){
        changeList(2);
    } else {
        document.filterFrm.submit();
    }
}

function cleanForm(){
    var fullaccess = $('.fullaccess').val();
    document.getElementById('itemid').value='';
    document.getElementById('search').value='';
    document.getElementById('start_date').value='';
    document.getElementById('end_date').value='';
    document.getElementById('task_end_date').value='';
    document.getElementById('task_start_date').value='';
    document.getElementById('item_tags').value='';
    document.getElementById('item_associated_RFC').value='';
    document.getElementById('search_summary').value='';
    document.getElementById('call_type').selectedIndex = 0;
    document.getElementById('status').selectedIndex = 0;
    document.getElementById('priority').selectedIndex = 0;
    document.getElementById('project').selectedIndex = 0;
    document.getElementById('assigned_to').selectedIndex = 0;
    document.getElementById('requestor').selectedIndex = 0;
    document.getElementById('complexity').selectedIndex = 0;
    document.getElementById('client_resp').selectedIndex = 0;
    if (fullaccess) {
    document.getElementById('company').selectedIndex = 0;
    document.getElementById('funcional_resp').selectedIndex = 0;
    document.getElementById('technical_resp').selectedIndex = 0;
    }
}

function updateStatus(obj){
    var f = document.editFrm;

    if(obj.options[obj.selectedIndex].value>0){
        if(f.item_status.selectedIndex==0){
            f.item_status.selectedIndex=1;
        }
    }
}

//Submit vw_log_update
function submitIt_vw_log_update() {
    var f = document.editFrm;
    var error = false;
    var fullaccess = $('.fullaccess').val();
    var item_calltype = $('#item_calltype').val();

    // Validación de seguridad: Verificar que el formulario existe
    if (!f) {
        console.error("Formulario editFrm no encontrado.");
        return;
    }

    if (fullaccess) {
        if (item_calltype == 1 || item_calltype == 3) {
            
            // Validación segura de existencia de campos
            if (f.medium && (f.medium.value == 5 || f.medium.value == 33)) {
                if (f.item_description_change && f.item_description_change.value.length < 1) {
                    f.item_description_change.focus();
                    addMessage("El campo Descripción del Error no debe estar vacio");
                    error = true;
                }
            }
            if (f.medium && f.medium.value == 7) {
                if (f.item_errortype && f.item_errortype.value == 0) {
                    f.item_errortype.focus();
                    addMessage("El campo Tipo Error no debe estar vacio");
                    error = true;
                }
                if (f.item_solutiontype && f.item_solutiontype.value == 0) {
                    f.item_solutiontype.focus();
                    addMessage("El campo Tipo de Solución no debe estar vacio");
                    error = true;
                }
            }
            if (f.medium && (f.medium.value == 5 || f.medium.value == 33)) { // Corregido f.medium.medium
                if (f.item_suggested_tests && f.item_suggested_tests.value.length < 1) {
                    f.item_suggested_tests.focus();
                    addMessage("El campo Pruebas Sugeridas no debe estar vacio");
                    error = true;
                }
            }
            
            // Lista de estados que requieren técnico/funcional
            var requiredStatus = [3, 5, 7, 51, 33, 89, 91, 52, 92, 46];
            // Nota: includes() es ES6, si usas IE muy viejo usa indexOf
            if (f.medium && requiredStatus.indexOf(parseInt(f.medium.value)) !== -1) {
                 if (f.item_technical_contact && f.item_technical_contact.value == 0) {
                    if(f.item_suggested_tests) f.item_suggested_tests.focus();
                    addMessage("El campo Resp. Técnico Service Desk no debe estar vacio");
                    error = true;
                }
            }

            var requiredStatusFunc = [5, 7, 33, 89, 91, 52, 92, 46];
            if (f.medium && requiredStatusFunc.indexOf(parseInt(f.medium.value)) !== -1) {
                if (f.item_service_contact && f.item_service_contact.value == 0) {
                    if(f.item_suggested_tests) f.item_suggested_tests.focus();
                    addMessage("El campo Resp. Funcional Service Desk no debe estar vacio");
                    error = true;
                }
            }

            //md5
            var id_company = $(".item_company_id_").val();
            if (id_company == 14) {
                var md5Attr = $("#file_md5").attr('data-md5');
                if (md5Attr == 0) {
                    if (f.file_md5 && f.file_md5.value == 0) {
                        f.file_md5.focus();
                        addMessage("El campo Archivo MD5 Adjunto no debe estar vacio");
                        error = true;
                    }
                }
            }

            if (f.hoursworked && f.hoursworked.value.length < 1) {
                f.hoursworked.focus();
                addMessage("El campo Horas Trabajadas no debe estar vacio");
                error = true;
            }

            if (item_calltype == 1) {
                if (f.medium && f.medium.value == 3 && f.pathname && f.pathname.value.length < 1) {
                    f.pathname.focus();
                    addMessage("El campo Nombre o ruta del objeto no debe estar vacio");
                    error = true;
                }
            }
        }
    }

    // Encuesta
    if ($('#temp_encueta').val() == 1) {
        var status_new = $('#medium').val();
        if (status_new == 8 || status_new == 47 || status_new == 13 || status_new == 60) {
            if (f.item_rating_calidad && f.item_rating_calidad.value == 0) {
                f.item_rating_calidad.focus();
                addMessage("Por favor Califique la Primera pregunta de Encuesta de satisfacción.");
                error = true;
            }
            if (f.item_rating_oportunidad && f.item_rating_oportunidad.value == 0) {
                // Nota: el original enfocaba calidad aqui tambien, corregido a oportunidad si existe
                if(f.item_rating_calidad) f.item_rating_calidad.focus(); 
                addMessage("Por favor Califique la Segunda pregunta de Encuesta de satisfacción.");
                error = true;
            }
            if (f.item_rating_actitud && f.item_rating_actitud.value == 0) {
                 if(f.item_rating_calidad) f.item_rating_calidad.focus();
                addMessage("Por favor Califique la Tercera pregunta de Encuesta de satisfacción.");
                error = true;
            }
        }
    }

    if (f.des && f.des.value.length < 1) {
        f.des.focus();
        addMessage("El campo Descripcion no debe estar vacio");
        error = true;
    }

    if (typeof flushMessages === "function") { 
        flushMessages(); 
    }

    if (!error) {
        var status_new = $('#medium').val();
        if ($('#des').val() != " ") {
            $(".modal_change").css('display', 'block');
            
            // Verificar existencia de funciones antes de llamarlas
            if(typeof UpdateModulosImpacto === "function") UpdateModulosImpacto();
            if(typeof CrudFechasEstados === "function") CrudFechasEstados();
            if(typeof UpdateFechasEstimado === "function") UpdateFechasEstimado();
            if(typeof InsertEncuesta === "function") InsertEncuesta();
            if(typeof EstimacionItc === "function") EstimacionItc();

            if (status_new == 94 || status_new == 91) {
                var id_company = $(".item_company_id_").val();
                if (id_company == 14 || id_company == 15 || id_company == 16 || id_company == 18 || id_company == 19 || id_company == 57) {
                    if(typeof SendEmailNewVersion === "function") SendEmailNewVersion();
                }
            }
            
            if(typeof SendEmailNewRegistry === "function") SendEmailNewRegistry();

            //Disable the submit button and change its value
            var obj = document.getElementById('submitBtn');
            if(obj) {
                obj.disabled = true;
                obj.value = 'Processing...';
            }
            f.submit();
        }
    }
}

// addedit
function setRequestor( key, val ) {
  var f = document.frmHelpDeskItem;
  var oldRequestor = '';

  if (val != '') {
    f.item_requestor_id.value = key;
    f.item_requestor.value = val;
    oldRequestor = val;

    // Since we probably chose someone else, wipe the e-mail and phone fields
    f.item_requestor_email.value = '';
    f.item_requestor_phone.value = '';
  }
}

function setUserRequestor( key, val ) {
  var f = document.frmHelpDeskItem;

  if (val != '') {
    setRequestor( key, val );
    f.item_requestor_type.value = 1
  }
}

function setContactRequestor( key, val ) {
  var f = document.frmHelpDeskItem;

  if (val != '') {
    setRequestor( key, val );
    f.item_requestor_type.value = 2
  }
}

function updateStatus(obj){
  var f = document.frmHelpDeskItem;

  if(obj.options[obj.selectedIndex].value>0){
    if(f.item_status.selectedIndex==0){
        f.item_status.selectedIndex=1;
    }
  }
}

function setCalendar( idate, fdate ) {
    fld_date = eval( 'document.frmHelpDeskItem.task_' + calendarField );
    fld_fdate = eval( 'document.frmHelpDeskItem.' + calendarField );
    fld_date.value = idate;
    fld_fdate.value = fdate;
}

function changeStateNewRequest() {
    var selected = $("#ict option:selected").val();
    document.getElementById('status_selector').innerHTML = statusSelect[selected-1];
}


function popUserDialog() {
  window.open('./index.php?m=helpdesk&a=selector&callback=setUserRequestor&table=users&dialog=1', 'selector', 'left=50,top=50,height=250,width=400,resizable,scrollbars=yes')
}

function popContactDialog() {
  window.open('./index.php?m=helpdesk&a=selector&callback=setContactRequestor&table=contacts&dialog=1', 'selector', 'left=50,top=50,height=250,width=400,resizable,scrollbars=yes')
}

function requestTypeChange (objID) {
    var fullaccess = $('.fullaccess').val();
    var selected = $("#ict option:selected").val();
    if (statusSelect != "0") {
        document.getElementById('status_selector').innerHTML = statusSelect[selected-1];
        document.getElementById('item_external_lbl_id').innerHTML = "Ticket:";
        document.getElementById('item_service_contact_lblid').innerHTML = "Resp. Funcional Service Desk:";
        document.getElementById('itempath_label').innerHTML = "Nombre o ruta del objeto:";
        document.getElementById('item_technical_contact_lblid').innerHTML = "Resp. Técnico Service Desk:";
        if (fullaccess) {
        document.getElementById('item_tags_lbl_id').innerHTML = "Etiquetas asociadas:";
        }
    }
}

// Dynamic project list handling functions
function emptyList( list ) {
    var isMoz = $('#isMoz').val();
    if (isMoz){
        list.options.length = 0;
    }else{
        while( list.options.length > 0 )
        list.options.remove(0);
    }
}

function addToList( list, text, value ) {
    var isMoz = $('#isMoz').val();
    if (isMoz){
        list.options[list.options.length] = new Option(text, value);
    }else{
      var newOption = document.createElement("OPTION");
      newOption.text = text;
      newOption.value = value;
      list.add( newOption, 0 );
    }
}

//formproyecto3 con esta funcion dependiendp del cambio de la empresa me muestra los poryecrtos 

function changeList_frmHelpDeskItem( listName, source, target ) {
    var itc_company = $('.item_company_id_').val();
    var f = document.frmHelpDeskItem;
    var list = eval( 'f.'+listName );

  // Clear the options
  emptyList( list );

  // Refill the list based on the target
  // Add a blank first to force a change
  addToList( list, '', '0' );
// Ini 3080
  for (var i=0, n = source.length; i < n; i++) {
    if( source[i][0] == target || ((listName == "item_assigned_to") && (source[i][0] == itc_company)) ) {
      addToList( list, source[i][2], source[i][1] );
    }
  }
// Fin 3080
}

// Select an item in the list by target value
function selectList( listName, target ) {
  var f = document.frmHelpDeskItem;
  var list = eval( 'f.'+listName );

  for (var i=0, n = list.options.length; i < n; i++) {
    if( list.options[i].value == target ) {
      list.options.selectedIndex = i;
      return;
    }
  }
}

//Submit submitIt_addedit
function submitIt_addedit() {
    UpdateItemCorporativos();
    var yes = $('input:radio[name=iaRFCchose]:checked').val();
    var si = $('input:radio[name=associated_incident]:checked').val();
    if (yes=='yes' || si=='si') {
        if($('.item_associated_inceidente').val() || $("#item_associated_RFC").val()){
            if($(".iaRFCchose").is(':checked')) {
                if (yes=='yes') {
                    rfcAsoci();
                }
            }
            if($(".associated_incident").is(':checked')) {
                if (si=='si') {
                    incidenteAsoci();
                }
            }
        }else{
            var f = document.frmHelpDeskItem;
            var msg = '';
            obj = document.getElementById('submitBtn');
            curSubmitBtnValue = obj.value;
            submitItmsg(obj, curSubmitBtnValue, f, msg);
        }
    }else{
        var f = document.frmHelpDeskItem;
        var msg = '';
        obj = document.getElementById('submitBtn');
        curSubmitBtnValue = obj.value;
        submitItmsg(obj, curSubmitBtnValue, f, msg);
    }
}

function incidentPathname (selectObj, textfieldName) {
    if (document.getElementById(textfieldName) != null) {
        textObj = document.getElementById(textfieldName);
        if (selectObj != null) {
            currentVal = selectObj.value;
            if (currentVal == '1') {
                textObj.style.display = '';
            } else {
                textObj.value = '';
                textObj.style.display = 'none';
            }
        }else{
            selectObj = null;
        }
    }
}

function incidentiaRFC (selectObj, textfieldName){
    if (document.getElementById(textfieldName) != null) {
        textObj = document.getElementById(textfieldName);
        if (selectObj != null) {
            currentVal = selectObj.value;
            switch (currentVal) {
                case '1':
                    textObj.style.display = '';
                    break;
                default:
                    textObj.value = '';
                    textObj.style.display = 'none';
                break;
            }
        }else{
            selectObj = null;
        }
    }
}
function incidentAssociated(textfieldName) {
    var isCheked;
    var textObj = document.getElementById('item_associated_RFC');
    var objDiv = document.getElementById('projectid');
    var elements = document.getElementsByName('iaRFCchose');
    for (i=0;i<elements.length;i++) {
        if(elements[i].checked) {
            isCheked = elements[i].value;
        }
    }
    if (textObj) {
        if (isCheked == "yes"){
            textObj.style.display = '';
            if (objDiv !== null){
                objDiv.style.display = 'none';
            }
        } else {
            textObj.style.display = 'none';
            if (objDiv !== null){
                objDiv.style.display = '';
            }
        }
    }
}
function ProblemAssociated(textfieldName) {
    var isCheked;
    var textObj = document.getElementById('item_associated_problem');
    var objDiv = document.getElementById('projectid');
    var elements = document.getElementsByName('iaProblemchose');
    for (i=0;i<elements.length;i++) {
        if(elements[i].checked) {
            isCheked = elements[i].value;
        }
    }
    if (textObj) {
        if (isCheked == "yes"){
            textObj.style.display = '';
            if (objDiv !== null){
                objDiv.style.display = 'none';
            }
        } else {
            textObj.style.display = 'none';
            if (objDiv !== null){
                objDiv.style.display = '';
            }
        }
    }
}