<?php /* HELPDESK $Id: list.php,v 1.19.4.11 2014/05/09 22:08:37 jhlozano Exp $ */
/**
*	Versión		GAP			Solicitud		Fecha			Realizó			Descripción
*	=========== =========== =============== =============== =============== ===================================================================================
*	100						2362			04/04/2013		jhlozano		Se modifica consulta de filtros, se corrige error en el campo Resumen
*							2576			19/04/2013		jhlozano		Se corrijío el despliegue de la lista de prioridad
*							2740			02/05/2013		jhlozano		Creación y configuración de los campos (Responsable F,T,C) para dotProject implantación
*							2773			21/05/2013		jhlozano		Se repararon los filtros al cambiar de paginación
*							3004			12/07/2013		jhlozano		Se añadió el campo de busqueda "Resumen"
*							3061			06/08/2013		jhlozano		Se corrigió el error generado al intentar buscar por el título.
*							28621			04/10/2013		jhlozano		Se adaptó la actualización automática de la lista de proyectos dependiendo la empresa seleccionada
*							28621			01/10/2013		jhlozano		Se ajustó el cambio de estado de los RFC cuando el estado es "Todos (ecepto cerradas)"
*							35279			09/04/2014		jhlozano		Adición del campo "RFC asociado" al filtro en la lista de los incidentes.
*							39289			19/09/2014		jhlozano		Se adicionaron los filtros para poder buscar por "responsable funcional", "responsable técnico" y "responsable cliente"
*							39257			14/10/2014		jhlozano		Adición de filtro en "lista"y "reportes" para visualizar los casos cerrados y rechazados por inactividad.
*/
include_once( dPgetConfig('root_dir') . '/modules/helpdesk/helpdesk.functions.php' );
include_once("./modules/helpdesk/config.php");

// Permite limpiar filtros persistidos en estado (AppUI) desde el botón "Limpiar campos"
$clearFilters = (int) dPgetParam($_GET, 'clear_filters', 0);
if ($clearFilters === 1) {
    $stateKeysToClear = array(
        'HelpDeskCallType',
        'HelpDeskStatus',
        'HelpDeskPriority',
        'HelpDeskSeverity',
        'HelpDeskSource',
        'HelpDeskOS',
        'HelpDeskApplication',
        'HelpDeskCompany',
        'HelpDeskProject',
        'HelpDeskAssignedTo',
        'HelpDeskRequestor',
        'HelpDeskFuncionalResp',
        'HelpDeskTechnicalResp',
        'HelpDeskClientResp',
        'HelpDeskStartDate',
        'HelpDeskEndDate',
        'HelpDeskComplexity',
        'HelpDeskTags',
        'HelpDeskListPage',
    );

    foreach ($stateKeysToClear as $stateKey) {
        $AppUI->setState($stateKey, null);
    }
}

$allowedCompanies = getAllowedCompanies();
// $allowedProjects = getAllowedProjects(0,1);

// Ini 28621

// --- CORRECCIÓN PHP 7.4: Undefined index company ---
// 1. Recuperamos la variable de forma segura. Si no existe, es null.
$req_company = isset($_REQUEST["company"]) ? $_REQUEST["company"] : null;
$state_company = $AppUI->getState('HelpDeskCompany');

// 2. Usamos la variable segura $req_company en lugar de $_REQUEST["company"]
if ( ($req_company !== null && $req_company <= 0) || (empty($req_company) && $state_company === null) ){
    $allowedProjects = getAllowedProjects(1,1);
} else {
    if (empty($req_company)){
        $compID = $state_company;
    } else {
        $compID = $req_company;
    }
    
    // Protección adicional: Si compID queda vacío, evitamos error SQL
    if (empty($compID)) {
        $compID = 0;
    }

    $sql = "SELECT project_id, project_name FROM projects WHERE project_company in (".$compID.")  and project_status = 3  ORDER BY project_name";
    $allowedProjects = db_loadHashList($sql);
}

// Fin 28621

// Ini 2773
$addURL = "";

$test = curPageURL();
$testArray = parse_url($test);
$urlQuery = $testArray['query'];
$queryArray = explode("&",$urlQuery);
foreach($queryArray as $row){
	if ($row != "m=helpdesk" && $row != "a=list"){
		$addURL .= "&".$row;
	}
}
// Fin 2773

$closedItemCode = array_search('helpdesk_statusClosed', $ist);

$AppUI->savePlace();

$df = $AppUI->getPref( 'SHDATEFORMAT' );
$tf = $AppUI->getPref( 'TIMEFORMAT' );
$format = $df." ".$tf;

// check sort order
$orderByField = dPgetParam($_GET, 'orderby', 'item_id');
if (isset( $_GET['orderby'] )) {
    $AppUI->setState( 'HelpDeskIdxOrderBy', $orderByField );
}
$orderby = $AppUI->getState( 'HelpDeskIdxOrderBy' ) ? $AppUI->getState( 'HelpDeskIdxOrderBy' ) : 'item_id';

// check sort order way (asc/desc)
if (isset($_GET['orderdesc'])) {
    $AppUI->setState('HelpDeskIdxOrderDesc', $_GET['orderdesc']);
}

$orderdesc = $AppUI->getState('HelpDeskIdxOrderDesc') ? $AppUI->getState('HelpDeskIdxOrderDesc') : 0;

if (isset($_GET['page'])) {
    $AppUI->setState('HelpDeskListPage', $_GET['page']);
} else {
    // If page isn't mentioned, we need to reset
    $AppUI->setState('HelpDeskListPage', 0);
}

$page = $AppUI->getState('HelpDeskListPage') ? $AppUI->getState('HelpDeskListPage') : 0;

$tarr = array();
$selectors = array();

// Check for user type. If customer, display restrictions should be applied
$fullaccess = ($AppUI->fullaccess);

//check for ticket filter

if ($HELPDESK_CONFIG['search_criteria_id']) {
    // ID a buscar
    $searchID = dPgetParam($_GET, 'itemid', '');

    if (strlen(trim($searchID)) > 0) {
        // Nota: item_id suele ser numérico; se mantiene LIKE por compatibilidad
        $tarr[] = "(LOWER(hi.item_id) LIKE LOWER('%" . db_escape($searchID) . "%'))";
    }

    // Leer project_id y company_id de forma segura (evita "Undefined index")
    $projectId = dPgetParam($_REQUEST, 'project_id', '');
    $companyId = dPgetParam($_REQUEST, 'company_id', '');

    // Cuando NO vienen filtro de proyecto ni de compañía, mostramos el campo de búsqueda por ID
    if ($projectId === '' && $companyId === '') {
        $selectors[] =
            '<td align="right" ><label for="itemid">'
            . $AppUI->_('helpdeskHdlr_number')
            . ':</label></td><td nowrap="nowrap" >'
            . '<input type="text" onkeypress="if(event.keyCode==13){changeList(1);return false;}" '
            . 'name="itemid" id="itemid" class="text" value="' . htmlspecialchars($searchID, ENT_QUOTES, 'UTF-8') . '" size="12">'
            . ' <input type="button" onclick="changeList(1);" value="'
            . $AppUI->_('Search')
            . '" class="button" /></td>';
    }
}


// check for search text

if ($HELPDESK_CONFIG['search_criteria_search']) {
    // Lee 'search' de forma segura
    $search = dPgetParam($_GET, 'search', '');

    if (strlen(trim($search)) > 0) {
        // Escapa para SQL
        $safeSearch = db_escape($search);
        $tarr[] = "(LOWER(hi.item_title) LIKE LOWER('%" . $safeSearch . "%'))";
    }

    // Evita "Undefined index" leyendo con valores por defecto
    $projectId = dPgetParam($_REQUEST, 'project_id', '');
    $companyId = dPgetParam($_REQUEST, 'company_id', '');

    if ($projectId === '' && $companyId === '') {
        // Escapa para HTML
        $searchHtml = htmlspecialchars($search, ENT_QUOTES, 'UTF-8');

        $selectors[] =
            '<td align="right"><label for="search">'
            . $AppUI->_('helpdeskAdd_title')
            . ':</label></td><td nowrap="nowrap">'
            . '<input type="text" onkeypress="if(event.keyCode==13){changeList(1);return false;};" '
            . 'name="search" id="search" class="text" value="' . $searchHtml . '" size="12">'
            . ' <input type="button" onclick="changeList(1);" value="'
            . $AppUI->_('Search')
            . '" class="button" /></td>';
    }
}


// Ini 3004
// check for search on summary

if ($HELPDESK_CONFIG['search_criteria_summary']) {
    // Lee el término de búsqueda de forma segura
    $search = dPgetParam($_GET, 'search_summary', '');

    if (strlen(trim($search)) > 0) {
        // Divide por espacios (uno o más)
        $terms = preg_split('/\s+/', trim($search));
        $parts = array();

        foreach ($terms as $term) {
            if ($term === '') {
                continue;
            }
            // Escapa cada término para SQL
            $safeTerm = db_escape($term);
            $parts[] = "(LOWER(hi.item_summary) LIKE LOWER('%" . $safeTerm . "%'))";
        }

        if (!empty($parts)) {
            // Une con AND como hacía el código original
            $tarr[] = '( ' . implode(' AND ', $parts) . ' )';
        }
    }

    // Evita "Undefined index"
    $projectId = dPgetParam($_REQUEST, 'project_id', '');
    $companyId = dPgetParam($_REQUEST, 'company_id', '');

    if ($projectId === '' && $companyId === '') {
        // Escapa para HTML
        $searchHtml = htmlspecialchars($search, ENT_QUOTES, 'UTF-8');

        $selectors[] =
            '<td align="right"><label for="search_summary">'
            . $AppUI->_('helpdeskAdd_summary')
            . ':</label></td><td nowrap="nowrap">'
            . '<input type="text" onkeypress="if(event.keyCode==13){changeList(1);return false;};" '
            . 'name="search_summary" id="search_summary" class="text" value="' . $searchHtml . '" size="12" />'
            . '</td>';
    }
}



// check for calltype filter

if (!empty($HELPDESK_CONFIG['search_criteria_call_type'])) {

    // Persistir el filtro en la sesión de AppUI
    if (isset($_GET['item_calltype'])) {
        // Fuerza a int para evitar sorpresas
        $AppUI->setState('HelpDeskCallType', (int) $_GET['item_calltype']);
    }
    $calltypeState = $AppUI->getState('HelpDeskCallType');
    $calltype      = ($calltypeState !== null) ? (int) $calltypeState : -1;

    if ($calltype >= 0) {
        $tarr[] = 'hi.item_calltype=' . $calltype;
    }

    // RFC asociado (aceptamos solo dígitos)
    $associatedrfc = trim((string) dPgetParam($_GET, 'item_associated_RFC', ''));
    if ($associatedrfc !== '' && ctype_digit($associatedrfc)) {
        $tarr[] = 'hi.item_associated_RFC=' . (int) $associatedrfc;
    }

    // Evitar "Undefined index"
    $projectId = dPgetParam($_REQUEST, 'project_id', '');
    $companyId = dPgetParam($_REQUEST, 'company_id', '');

    if ($projectId === '' && $companyId === '') {

        // 1) Arreglo de opciones primero en variable (para no pasar expresión por referencia)
        $calltypeOptions = arrayMerge(array('-1' => 'All'), (array) $ict);

        // 2) Construcción del HTML del selector
        $selectorHtml  = '<td align="right" nowrap><label for="call_type">'
                       . $AppUI->_('helpdeskAdd_calltype')
                       . ':</label></td><td>'
                       . arraySelect(
                            $calltypeOptions, // <-- variable, no expresión
                            'item_calltype',
                            'size="1" id="call_type" class="text" onchange="changeList(1)"',
                            $calltype,
                            true
                         );

        if ($calltype === 1) {
            // Escapar para HTML
            $associatedrfcHtml = htmlspecialchars($associatedrfc, ENT_QUOTES, 'UTF-8');

            $selectorHtml .= '<br/> ' . $AppUI->_('helpdeskAdd_itemAssociated') . ': '
                           . "<input id='item_associated_RFC' style='width:65px;' class='text' "
                           . "type='text' onkeypress='if(event.keyCode==13){changeList(1);return false;};' "
                           . "size='5' maxlength='10' value='{$associatedrfcHtml}' name='item_associated_RFC'> ";
        } else {
            $selectorHtml .= "<input type='hidden' id='item_associated_RFC' value='' >";
        }

        $selectorHtml .= '</td>';
        $selectors[]    = $selectorHtml;
    }
}


$addSQL_status='';
// --- CORRECCIÓN PHP 7.4: Undefined index item_calltype ---
// 1. Obtenemos el valor de forma segura. Si no existe, asignamos -1.
$req_calltype = isset($_GET['item_calltype']) ? $_GET['item_calltype'] : -1;

// 2. Usamos la variable segura $req_calltype en lugar de $_GET
if($req_calltype != -1 && $req_calltype != "" && $req_calltype != null){
    $addSQL_status = "AND hst.status_calltype = ". $req_calltype;
}
// Ini 	32781
$sql="SELECT *
FROM helpdesk_status hst
LEFT JOIN helpdesk_statuschange hsch
ON (hst.status_id = hsch.final_status AND hst.status_calltype = hsch.calltype)
WHERE 1=1 AND hst.status_active = 1 ". $addSQL_status ."  ORDER BY status_lang2";
// Fin 32781

$availableStatus = (array) db_loadHashList($sql);

// Lee filtros de forma segura
$calltype   = (int) dPgetParam($_GET, 'item_calltype', 0);
$itemStatus = dPgetParam($_GET, 'item_status', -1);

// Siempre arma las opciones base en una VARIABLE (no una expresión)
$baseOptions = array(
    '-1' => $AppUI->_('All'),
    '-2' => $AppUI->_('helpdesk_statusAllNotClosed'),
);

// Decide las opciones finales
if ($calltype > 0 && !empty($availableStatus)) {
    // Mezcla base + estados disponibles
    // Usa arrayMerge si existe (dotProject), si no, array_merge nativo
    if (function_exists('arrayMerge')) {
        $options = arrayMerge($baseOptions, $availableStatus);
    } else {
        $options = array_merge($baseOptions, $availableStatus);
    }
} else {
    // Solo las opciones base
    $options = $baseOptions;
}

// Render del <select>
$commonStatusSelector = arraySelect(
    $options,
    'item_status',
    'size="1" class="text" id="status" onchange="changeList(1)" ',
    $itemStatus,
    true
);



$statusSelector   = $commonStatusSelector;

// Reunir los códigos (IDs) cuyo nombre sea 'helpdesk_statusClosed'
$itemsCode = array();
if (is_array($availableStatus)) {
    foreach ($availableStatus as $statusId => $statusName) {
        if ($statusName === 'helpdesk_statusClosed') {
            $itemsCode[] = (int)$statusId;
        }
    }
}

// Convertir a string separado por comas, o dejar vacío si no hay coincidencias
$closedItemCode = '';
if (!empty($itemsCode)) {
    $closedItemCode = implode(', ', $itemsCode);
}

// (a partir de aquí usas $closedItemCode donde lo necesites)

// Fin 3016

// check for status filter

if (!empty($HELPDESK_CONFIG['search_criteria_status'])) {
    // Persistir el filtro en la sesión cuando venga por GET
    $itemStatusGet = dPgetParam($_GET, 'item_status', null);
    if ($itemStatusGet !== null) {
        $AppUI->setState('HelpDeskStatus', (int)$itemStatusGet);
    }

    // Estado actual (por defecto -1 = todos)
    $status = $AppUI->getState('HelpDeskStatus');
    $status = ($status !== null) ? (int)$status : -1;

    // Armar condición SQL
    if ($status >= 0) {
        $tarr[] = 'hi.item_status=' . $status;
    } elseif ($status === -2) {
        // Todos menos cerrados y devueltos
        $tarr[] = "(hs.status_name NOT LIKE 'helpdesk_statusClosed' AND hs.status_name NOT LIKE 'helpdesk_statusReturn')";
    }

    // Evitar undefined index leyendo con valor por defecto
    $projectId = dPgetParam($_REQUEST, 'project_id', '');
    $companyId = dPgetParam($_REQUEST, 'company_id', '');

    // Mostrar selector solo cuando no se está filtrando por proyecto/compañía
    if ($projectId === '' && $companyId === '') {
        // Si por alguna razón $statusSelector no está construido aún, crear uno básico
        if (empty($statusSelector)) {
            $baseOptions = array(
                '-1' => $AppUI->_('All'),
                '-2' => $AppUI->_('helpdesk_statusAllNotClosed'),
            );
            $statusSelector = arraySelect(
                $baseOptions,
                'item_status',
                'size="1" class="text" id="status" onchange="changeList(1)" ',
                $status,
                true
            );
        }

        $selectors[] =
            '<td align="right"><label for="status">'
            . $AppUI->_('Status')
            . ':</label></td><td>'
            . $statusSelector
            . '</td>';
    }
}


// check for priority filter

if (!empty($HELPDESK_CONFIG['search_criteria_priority'])) {
    // Si viene por GET, persiste en el estado del AppUI
    $priorityGet = dPgetParam($_GET, 'item_priority', null);
    if ($priorityGet !== null) {
        $AppUI->setState('HelpDeskPriority', (int)$priorityGet);
    }

    // Lee el estado actual (por defecto -1 = All)
    $priority = $AppUI->getState('HelpDeskPriority');
    $priority = ($priority !== null) ? (int)$priority : -1;

    // Filtro SQL
    if ($priority >= 0) {
        $tarr[] = 'hi.item_priority=' . $priority;
    }

    // Evita "Undefined index" usando lectura segura
    $projectId = dPgetParam($_REQUEST, 'project_id', '');
    $companyId = dPgetParam($_REQUEST, 'company_id', '');

    if ($projectId === '' && $companyId === '') {
        // Opciones del selector (incluye 'All' y 'No especificado')
        $options = arrayMerge(
            array(
                '-1' => $AppUI->_('All'),
                '0'  => $AppUI->_('helpdesk_notspecified')
            ),
            $ipri // prioridades desde BD, ya existentes
        );

        $selectors[] =
            '<td align="right"><label for="priority">'
            . $AppUI->_('helpdeskAdd_priority')
            . ':</label></td><td>'
            . arraySelect(
                $options,
                'item_priority',
                'size="1" id="priority" class="text" onchange="changeList(1)"',
                $priority,
                true
            )
            . '</td>';
    }
}


// check for severity filter
if($HELPDESK_CONFIG['search_criteria_severity']){
    if (isset( $_GET['item_severity'] )) {
        $AppUI->setState( 'HelpDeskSeverity', $_GET['item_severity'] );
    }

    $item_severity = $AppUI->getState( 'HelpDeskSeverity' ) !== null ? $AppUI->getState( 'HelpDeskSeverity' ) : -1;

    if ($item_severity >= 0) {
        $tarr[] = "hi.item_severity=$item_severity";
    }

    if (!$_REQUEST['project_id'] && !$_REQUEST['company_id']) {
        $selectors[] = '<td align="right"><label for="severity">'
        . $AppUI->_('Severity')
        . ":</label></td><td>"
        . arraySelect( arrayMerge( array( '-1'=>'All' ), $isv ),
                              'item_severity',
						                  'size="1" id="severity" class="text" onchange="changeList(1)"',
        $item_severity, true )
        . "</td>";
    }
}

// check for source filter
if($HELPDESK_CONFIG['search_criteria_call_source']){
    if (isset( $_GET['item_source'] )) {
        $AppUI->setState( 'HelpDeskSource', $_GET['item_source'] );
    }

    $item_source = $AppUI->getState( 'HelpDeskSource' ) !== null ? $AppUI->getState( 'HelpDeskSource' ) : -1;

    if ($item_source >= 0) {
        $tarr[] = "hi.item_source=$item_source";
    }

    if (!$_REQUEST['project_id'] && !$_REQUEST['company_id']) {
        $selectors[] = '<td align="right" nowrap><label for="call_source">'
        . $AppUI->_('helpdeskAdd_callsrcs')
        . ":</label></td><td>"
        . arraySelect( arrayMerge( array( '-1'=>'All' ), $ics ),
                              'item_source',
						                  'size="1" id="call_source" class="text" onchange="changeList(1)"',
        $item_source, true)
        . "</td>";
    }
}

// check for os filter
if($HELPDESK_CONFIG['search_criteria_os']){
    if (isset( $_GET['item_os'] )) {
        $AppUI->setState( 'HelpDeskOS', $_GET['item_os'] );
    }

    $item_os = $AppUI->getState( 'HelpDeskOS' ) !== null ? $AppUI->getState( 'HelpDeskOS' ) : -1;

    if (isset($item_os)  && strlen($item_os)>0 && $item_os!='-1') {
        $tarr[] = "hi.item_os='$item_os'";
    }

    if (!$_REQUEST['project_id'] && !$_REQUEST['company_id']) {
        $selectors[] = '<td align="right"><label for="os">'
        . $AppUI->_('helpdeskAdd_os')
        . ":</label></td><td>"
        . arraySelect( arrayMerge( array( '-1'=>'All' ), $ios ),
			'item_os', 'size="1" id="os" class="text" onchange="changeList(1)"',
        	$item_os, true )
        . "</td>";
    }
}

// check for application filter
if($HELPDESK_CONFIG['search_criteria_application']){
    if (isset( $_GET['item_application'] )) {
        $AppUI->setState( 'HelpDeskApplication', $_GET['item_application'] );
    }

    $item_application = $AppUI->getState( 'HelpDeskApplication' ) !== null ? $AppUI->getState( 'HelpDeskApplication' ) : -1;

    if (isset($item_application)  && strlen($item_application)>0 && $item_application!='-1') {
        $tarr[] = "hi.item_application='$item_application'";
    }

    if (!$_REQUEST['project_id'] && !$_REQUEST['company_id']) {
        $selectors[] = '<td align="right"><label for="application">'
        . $AppUI->_('helpdeskAdd_application')
        . "</label>:</td><td>"
        . arraySelect( arrayMerge( array( '-1'=>'All' ), $iap ),
			'item_application', 'size="1" id="application" class="text" onchange="changeList(1)"',
        	$item_application, true)
        . "</td>";
    }
}
// check for company filter


if (!empty($HELPDESK_CONFIG['search_criteria_company']) && !empty($fullaccess)) {
    // Si viene por GET, persiste el filtro en AppUI
    $companyGet = dPgetParam($_GET, 'company', null);
    if ($companyGet !== null) {
        $AppUI->setState('HelpDeskCompany', (int)$companyGet);
    }

    // Leer company_id de la request de forma segura
    $companyIdReq = dPgetParam($_REQUEST, 'company_id', '');

    // Resolver el valor de $company
    if ($companyIdReq === '') {
        $company = $AppUI->getState('HelpDeskCompany');
        $company = ($company !== null) ? (int)$company : -1;
    } else {
        $company = (int)$companyIdReq;
    }

    // Condición SQL si corresponde
    if ($company >= 0) {
        $tarr[] = 'hi.item_company_id=' . $company;
    }

    // Evitar Undefined index para decidir si mostramos el selector
    $projectIdReq  = dPgetParam($_REQUEST, 'project_id', '');
    $companyIdReq2 = dPgetParam($_REQUEST, 'company_id', '');

    if ($projectIdReq === '' && $companyIdReq2 === '') {
        // --- FIX PHP 7.4: pasar variables (no expresiones) por referencia ---
        if (!is_array($allowedCompanies)) {
            $allowedCompanies = array();
        }
        $baseAll = array('-1' => $AppUI->_('All'));  // variable, no expresión
        $companiesForSelect = arrayMerge($baseAll, $allowedCompanies); // ambos son variables

        $selectors[] =
            '<td align="right"><label for="company">'
            . $AppUI->_('Company')
            . ':</label></td><td>'
            . arraySelect(
                $companiesForSelect,                          // variable (OK)
                'company',
                'size="1" id="company" class="text" onchange="changeList(1)"',
                $company
            )
            . '</td>';
    }
}



// check for project filter

if ($HELPDESK_CONFIG['search_criteria_project']) {
    $listProject   = dPgetParam($_GET, 'project', -1);
    $listProjectID = dPgetParam($_REQUEST, 'project_id', '');

    if ($listProject !== -1) {
        $AppUI->setState('HelpDeskProject', (int)$listProject);
    }

    if ($listProjectID === '') {
        $project = $AppUI->getState('HelpDeskProject');
        $project = ($project !== null) ? (int)$project : -1;
    } else {
        $project = (int)$listProjectID;
    }

    if ($project >= 0) {
        $tarr[] = 'hi.item_project_id=' . $project;
    }

    // --- Construcción del listado de proyectos
    // Si NO quieres restricciones extra además de ACL:
    $sql =
        "SELECT project_id, project_name FROM projects" .
        "\n WHERE " . getCompanyPerms("project_company", null, PERM_READ) .
        "\n ORDER BY project_name";

    $project_list = db_loadHashList($sql);

    // Si tienes un array $allowedProjects ya armado en tu flujo:
    $arrayProjects = isset($allowedProjects) && is_array($allowedProjects) ? $allowedProjects : $project_list;

    // Mostrar selector sólo si no viene fijado por request
    $reqProjectId = dPgetParam($_REQUEST, 'project_id', '');
    if ($reqProjectId === '') {
        // FIX PHP 7.4: no pasar expresiones por referencia a arrayMerge
        $baseProjects = array(
            '-1' => '(' . $AppUI->_('All') . ')',
            '0'  => '(' . $AppUI->_('Without Project') . ')'
        );
        $projectsForSelect = arrayMerge($baseProjects, $arrayProjects);

        $selectors[] =
            '<td align="right"><label for="project">' . $AppUI->_('Project') . ':</label></td><td>' .
            arraySelect(
                $projectsForSelect,
                'project',
                'size="1" id="project" class="text" onchange="changeList(1)"',
                $project
            ) .
            '</td>';
    }
}



// check for assigned_to filter

if ($HELPDESK_CONFIG['search_criteria_assigned_to']) {
    // Lee el filtro desde GET y persiste en el estado
    $listAssigned = dPgetParam($_GET, 'assigned_to', '');
    if ($listAssigned !== '') {
        $AppUI->setState('HelpDeskAssignedTo', (int)$listAssigned);
    }

    // Recupera el valor persistido (por defecto -1)
    $assigned_to = $AppUI->getState('HelpDeskAssignedTo');
    $assigned_to = ($assigned_to !== null) ? (int)$assigned_to : -1;

    // Condición SQL si aplica
    if ($assigned_to >= 0) {
        $tarr[] = 'hi.item_assigned_to=' . $assigned_to;
    }

    // Arma la lista de "Asignado a"
    $sql = "
        SELECT DISTINCT
            u.user_id,
            CONCAT(c.contact_first_name, ' ', c.contact_last_name) AS full_name
        FROM users u
        INNER JOIN contacts c    ON c.contact_id = u.user_contact
        INNER JOIN helpdesk_items hi2 ON hi2.item_assigned_to = u.user_id
        ORDER BY c.contact_first_name
    ";
    // db_loadHashList usa la 1a columna como clave y la 2a como valor
    $assigned_to_list = db_loadHashList($sql);

    // Evita 'Undefined index' usando lectura segura
    $reqProjectId = dPgetParam($_REQUEST, 'project_id', '');

    if ($reqProjectId === '') {
        // FIX: no pasar expresión directa a arrayMerge
        $baseAssigned = array('-1' => $AppUI->_('All'));
        $assignedForSelect = arrayMerge($baseAssigned, $assigned_to_list);

        $selectors[] =
            '<td align="right" nowrap><label for="assigned_to">'
            . $AppUI->_('helpdeskAdd_assignedto')
            . ':</label></td><td>'
            . arraySelect(
                $assignedForSelect,
                'assigned_to',
                'size="1" id="assigned_to" class="text" onchange="changeList(1)"',
                $assigned_to
            )
            . '</td>';
    }
}




if ($HELPDESK_CONFIG['search_criteria_requestor']) {
    // Lee el filtro desde GET y persiste en el estado
    $listRequestor = dPgetParam($_GET, 'requestor', '');
    if ($listRequestor !== '') {
        // guardamos exactamente la cadena que viene
        $AppUI->setState('HelpDeskRequestor', $listRequestor);
    }

    // Recupera el valor persistido (por defecto -1)
    $requestor = $AppUI->getState('HelpDeskRequestor');
    $requestor = ($requestor !== null) ? (string)$requestor : '-1';

    // Condición SQL si aplica (sanea comillas)
    if ($requestor !== '-1' && $requestor !== '') {
        // si tienes db_escape úsalo; si no, addslashes
        $reqEsc = addslashes($requestor);
        $tarr[] = "hi.item_requestor='{$reqEsc}'";
    }

    // Lista de solicitantes (clave y valor = nombre del solicitante)
    $sql = "
        SELECT DISTINCT item_requestor AS requestor_key,
                        item_requestor AS requestor_name
        FROM helpdesk_items
        WHERE " . getCompanyPerms("item_company_id", null, PERM_READ) . "
        ORDER BY item_requestor
    ";
    // db_loadHashList: 1a columna = clave, 2a = valor
    $requestor_list = db_loadHashList($sql);
    if (!is_array($requestor_list)) {
        $requestor_list = array();
    }

    // Evita Undefined index leyendo con valor por defecto
    $reqProjectId = dPgetParam($_REQUEST, 'project_id', '');

    if ($reqProjectId === '') {
        // No pases expresiones directo a arrayMerge
        $baseReq = array('-1' => $AppUI->_('All'));
        $requestorForSelect = arrayMerge($baseReq, $requestor_list);

        $selectors[] =
            '<td align="right"><label for="requestor">'
            . $AppUI->_('helpdeskAdd_requestor')
            . ':</label></td><td>'
            . arraySelect(
                $requestorForSelect,
                'requestor',
                'size="1" id="requestor" class="text" onchange="changeList(1)"',
                $requestor
            )
            . '</td>';
    }
}

// Ini 39289

if (!empty($fullaccess)) {

    /* ===================== Responsable Funcional ===================== */
    if (!empty($HELPDESK_CONFIG['search_criteria_funcional_resp'])) {
        // Lee filtro y persiste
        $listFuncional = (int) dPgetParam($_GET, 'funcional_resp', -1);
        if ($listFuncional !== -1) {
            $AppUI->setState('HelpDeskFuncionalResp', $listFuncional);
        }

        // Recupera estado
        $funcional_resp = $AppUI->getState('HelpDeskFuncionalResp');
        $funcional_resp = ($funcional_resp !== null) ? (int)$funcional_resp : -1;

        // Condición SQL
        if ($funcional_resp >= 0) {
            $tarr[] = 'hi.item_service_contact=' . $funcional_resp;
        }

        // Lista de opciones (user_id => nombre completo)
        $companyFilter = isset($HELPDESK_CONFIG['the_company']) ? (int)$HELPDESK_CONFIG['the_company'] : 0;
        $sql = "
            SELECT user_id, CONCAT(contact_first_name, ' ', contact_last_name)
            FROM users
            INNER JOIN contacts ON contact_id = user_contact
            INNER JOIN helpdesk_items ON item_service_contact = user_id
            WHERE contact_company = {$companyFilter}
            ORDER BY contact_first_name
        ";
        $funcional_resp_list = db_loadHashList($sql);
        if (!is_array($funcional_resp_list)) {
            $funcional_resp_list = array();
        }

        // Evita Undefined index en project_id
        $reqProjectId = dPgetParam($_REQUEST, 'project_id', '');
        if ($reqProjectId === '') {
            $baseOpt = array('-1' => $AppUI->_('All'));
            $opts    = arrayMerge($baseOpt, $funcional_resp_list);

            $selectors[] =
                '<td align="right" nowrap><label for="funcional_resp">'
                . $AppUI->_('helpdeskAdd_serviceContact')
                . ':</label></td><td>'
                . arraySelect(
                    $opts,
                    'funcional_resp',
                    'size="1" id="funcional_resp" class="text" onchange="changeList(1)"',
                    $funcional_resp
                )
                . '</td>';
        }
    }

    /* ===================== Responsable Técnico ===================== */
    if (!empty($HELPDESK_CONFIG['search_criteria_technical_resp'])) {
        // Lee filtro y persiste
        $listTechnical = (int) dPgetParam($_GET, 'technical_resp', -1);
        if ($listTechnical !== -1) {
            $AppUI->setState('HelpDeskTechnicalResp', $listTechnical);
        }

        // Recupera estado
        $technical_resp = $AppUI->getState('HelpDeskTechnicalResp');
        $technical_resp = ($technical_resp !== null) ? (int)$technical_resp : -1;

        // Condición SQL
        if ($technical_resp >= 0) {
            $tarr[] = 'hi.item_technical_contact=' . $technical_resp;
        }

        // Lista de opciones (user_id => nombre completo)
        $companyFilter = isset($HELPDESK_CONFIG['the_company']) ? (int)$HELPDESK_CONFIG['the_company'] : 0;
        $sql = "
            SELECT user_id, CONCAT(contact_first_name, ' ', contact_last_name)
            FROM users
            INNER JOIN contacts ON contact_id = user_contact
            INNER JOIN helpdesk_items ON item_technical_contact = user_id
            WHERE contact_company = {$companyFilter}
            ORDER BY contact_first_name
        ";
        $technical_resp_list = db_loadHashList($sql);
        if (!is_array($technical_resp_list)) {
            $technical_resp_list = array();
        }

        // Evita Undefined index en project_id
        $reqProjectId2 = dPgetParam($_REQUEST, 'project_id', '');
        if ($reqProjectId2 === '') {
            $baseOpt2 = array('-1' => $AppUI->_('All'));
            $opts2    = arrayMerge($baseOpt2, $technical_resp_list);

            $selectors[] =
                '<td align="right" nowrap><label for="technical_resp">'
                . $AppUI->_('helpdeskAdd_techContact')
                . ':</label></td><td>'
                . arraySelect(
                    $opts2,
                    'technical_resp',
                    'size="1" id="technical_resp" class="text" onchange="changeList(1)"',
                    $technical_resp
                )
                . '</td>';
        }
    }
}

// check for client_resp filter

if (!empty($HELPDESK_CONFIG['search_criteria_client_resp'])) {
    // Lee el filtro desde GET y persiste en el estado de AppUI
    $listClient = dPgetParam($_GET, 'client_resp', -1);
    $listClient = (int)$listClient;
    if ($listClient !== -1) {
        $AppUI->setState('HelpDeskClientResp', $listClient);
    }

    // Recupera el valor persistido (o -1 por defecto)
    $client_resp = $AppUI->getState('HelpDeskClientResp');
    $client_resp = ($client_resp !== null) ? (int)$client_resp : -1;

    // Condición para el WHERE si aplica
    if ($client_resp >= 0) {
        $tarr[] = 'hi.item_client_contact=' . $client_resp;
    }

    // Construye la lista de opciones (user_id => "Nombre Apellido")
    $sql = "
        SELECT user_id, CONCAT(contact_first_name, ' ', contact_last_name)
        FROM users
        INNER JOIN contacts ON contact_id = user_contact
        INNER JOIN helpdesk_items ON item_client_contact = user_id
        WHERE " . getCompanyPerms('contact_company', null, PERM_READ) . "
        ORDER BY contact_first_name
    ";
    $client_resp_list = db_loadHashList($sql);
    if (!is_array($client_resp_list)) {
        $client_resp_list = array();
    }

    // Evita Undefined index leyendo project_id de forma segura
    $reqProjectId = dPgetParam($_REQUEST, 'project_id', '');

    if ($reqProjectId === '') {
        // Arma el combo (usando variable para el primer array para evitar "Only variables...")
        $baseOpt = array('-1' => $AppUI->_('All'));
        $opts    = arrayMerge($baseOpt, $client_resp_list);

        $selectors[] =
            '<td align="right" nowrap><label for="client_resp">'
            . $AppUI->_('helpdeskAdd_clientContact')
            . ':</label></td><td>'
            . arraySelect(
                $opts,
                'client_resp',
                'size="1" id="client_resp" class="text" onchange="changeList(1)"',
                $client_resp
            )
            . '</td>';
    }
}

// Fin 39289
// check date filter
if($HELPDESK_CONFIG['search_criteria_date']){
    $list_start_date = dPgetParam( $_GET, "task_start_date", 0 );
    $list_end_date = dPgetParam( $_GET, "task_end_date", 0 );
    
    
    if (!empty( $list_start_date )) {
        $AppUI->setState( 'HelpDeskStartDate', $list_start_date );
    } else {
        $AppUI->setState( 'HelpDeskStartDate', '' );
    }
    if (!empty( $list_end_date )) {
        $AppUI->setState( 'HelpDeskEndDate', $list_end_date );
    } else {
        $AppUI->setState( 'HelpDeskEndDate', '' );
    }

    $currentStartDate = $AppUI->getState( 'HelpDeskStartDate' );
    $currentEndDate = $AppUI->getState( 'HelpDeskEndDate' );
    
    $startDate = $currentStartDate !== '' ? new CDate($currentStartDate) : '';
    $endDate = $currentEndDate !== '' ? new CDate($currentEndDate) : '';

    $startDateField = $startDate ? $startDate->format( $df ) : '';
    $startDateHField = $startDate ? $startDate->format( FMT_TIMESTAMP_DATE ) : '';
    $startDateMysql = $startDate ? $startDate->format( FMT_DATETIME_MYSQL ) : '';
    
    /* The time is fixed at the end of the day, so the query includes the items created during 
    the specified date */
    if (($startDate !== '') && (!$currentStartDate || $currentStartDate == '')) {
        $startDate->subtractSpan( new Date_Span( "30,0,0,0" ) );
    }
    if ($endDate !== '')
        $endDate->setTime(23, 59, 59);
    $endDateField = $endDate ? $endDate->format( $df ) : '';
    $endDateHField = $endDate ? $endDate->format( FMT_TIMESTAMP_DATE ) : '';
    $endDateMysql = $endDate ? $endDate->format( FMT_DATETIME_MYSQL ) : '';
    
    if (isset($startDate)  && $startDate!='') {
        $tarr[] = "hi.item_created >= '$startDateMysql'";
    }
    
    if (isset($endDate)  && $endDate!='') {
        $tarr[] = "hi.item_created <= '$endDateMysql'";
    }
    
    $selectors[] = '<td align="right"><label for="start_date" >'
    . $AppUI->_('helpdeskAdd_startDate')
    . ':</label></td><td>'
    . '<input type="hidden" name="task_start_date" id="task_start_date"'
        .'value="'. $startDateHField. '" />'
// Ini 35279
    .'<input type="text" onkeypress="if(event.keyCode == 13){changeList(1);return false;};" id="start_date" name="start_date" value="'. $startDateField.'" '
// Fin 35279    
    .'class="datepicker" onchange="formatDate(this.value,\'task_start_date\',\'yyyymmdd\');" />'
    .'</td>';
    
    $selectors[] = '<td align="right"><label for="end_date" >'
    . $AppUI->_('helpdeskAdd_endDate')
    . ':</label></td><td>'
    . '<input type="hidden" name="task_end_date" id="task_end_date"'
    .'value="'. $endDateHField. '" />'
// Ini 35279
    .'<input type="text" onkeypress="if(event.keyCode == 13){changeList(1);return false;};" id="end_date" name="end_date" value="'. $endDateField.'" '
// Fin 35279
    .'class="datepicker" onchange="formatDate(this.value,\'task_end_date\',\'yyyymmdd\');"/>'
    .'</td>';
}

//checks complexity filter

if (!empty($HELPDESK_CONFIG['search_criteria_complexity'])) {
    // Persistir el filtro en estado de AppUI si viene por GET
    if (isset($_GET['item_complexity'])) {
        $AppUI->setState('HelpDeskComplexity', (int)$_GET['item_complexity']);
    }

    // Obtener valor actual (por defecto -1)
    $item_complexity = $AppUI->getState('HelpDeskComplexity');
    $item_complexity = ($item_complexity !== null) ? (int)$item_complexity : -1;

    // Agregar condición al WHERE si corresponde
    if ($item_complexity > 0) {
        $tarr[] = 'hi.item_complexity = ' . $item_complexity;
    }

    // Leer project_id y company_id de forma segura para evitar "Undefined index"
    $reqProjectId = dPgetParam($_REQUEST, 'project_id', '');
    $reqCompanyId = dPgetParam($_REQUEST, 'company_id', '');

    if ($reqProjectId === '' && $reqCompanyId === '') {
        // Preparar opciones del combo evitando "Only variables should be passed by reference"
        $baseOpt = array('-1' => $AppUI->_('All'));
        $opts    = arrayMerge($baseOpt, (array)$complexity);

        $selectors[] =
            '<td align="right"><label for="complexity">'
            . $AppUI->_('helpdeskAdd_complexity2')
            . ':</label></td><td>'
            . arraySelect(
                $opts,
                'item_complexity',
                'size="1" id="complexity" class="text" onchange="changeList(1)"',
                $item_complexity,
                true
            )
            . '</td>';
    }
}


//checks tags  filter

if (!empty($HELPDESK_CONFIG['search_criteria_tags'])) {
    // Lee el valor desde GET (string) de forma segura
    $searchID = dPgetParam($_GET, 'item_tags', '');

    // Persistir en el estado de AppUI si llega por GET
    if (isset($_GET['item_tags'])) {
        $AppUI->setState('HelpDeskTags', $searchID);
    }

    // Valor actual desde el estado (por defecto cadena vacía)
    $item_tags = $AppUI->getState('HelpDeskTags');
    $item_tags = ($item_tags !== null) ? (string)$item_tags : '';

    // Si hay tags, arma el WHERE (OR entre tags)
    if ($item_tags !== '') {
        // Separar por coma, limpiar espacios y descartar vacíos
        $tags = array_filter(array_map('trim', explode(',', $item_tags)), static function ($t) {
            return $t !== '';
        });

        if (!empty($tags)) {
            $parts = array();
            foreach ($tags as $tag) {
                // Escapar mínimamente para el LIKE
                $safeTag = addslashes($tag);
                $parts[] = "hi.item_tags LIKE '%{$safeTag}%'";
            }
            // (tag1 OR tag2 OR tag3)
            $tarr[] = '(' . implode(' OR ', $parts) . ')';
        }
    }

    // Evitar Undefined index al decidir si mostramos el selector
    $reqProjectId = dPgetParam($_REQUEST, 'project_id', '');
    $reqCompanyId = dPgetParam($_REQUEST, 'company_id', '');

    if ($reqProjectId === '' && $reqCompanyId === '') {
        $searchHtml = htmlspecialchars($searchID, ENT_QUOTES, 'UTF-8');

        $selectors[] =
            '<td align="right"><label for="item_tags">'
            . $AppUI->_('helpdeskAdd_tags')
            . ':</label></td><td nowrap="nowrap">'
            . '<input type="text" '
            . 'onkeypress="if(event.keyCode==13){changeList(1);return false;};" '
            . 'name="item_tags" id="item_tags" class="text" value="' . $searchHtml . '" size="12">'
            . ' <input type="button" onclick="changeList(1);" value="'
            . $AppUI->_('Search')
            . '" class="button" /></td>';
    }
}



if (!empty($HELPDESK_CONFIG['search_inactivity'])) {
    // Leer los checkboxes de forma segura (si vienen marcados en GET)
    $closeFlag  = dPgetParam($_GET, 'item_inactivity_close',  null);
    $returnFlag = dPgetParam($_GET, 'item_inactivity_return', null);

    $closeReturnParts = array();

    if ($closeFlag !== null) {
        $closeReturnParts[] = 'hi.item_inactivity = 1';
    }
    if ($returnFlag !== null) {
        $closeReturnParts[] = 'hi.item_inactivity = 2';
    }

    if (!empty($closeReturnParts)) {
        // (hi.item_inactivity = 1 OR hi.item_inactivity = 2)
        $tarr[] = '(' . implode(' OR ', $closeReturnParts) . ')';
    }

    // Para “checked” en los inputs
    $closeChecked  = ($closeFlag  !== null) ? 'checked="checked"' : '';
    $returnChecked = ($returnFlag !== null) ? 'checked="checked"' : '';

    // Evitar Undefined index al decidir si mostrar
    $reqProjectId = dPgetParam($_REQUEST, 'project_id', '');
    $reqCompanyId = dPgetParam($_REQUEST, 'company_id', '');

    if ($reqProjectId === '' && $reqCompanyId === '') {

        // 3ª columna: label a la derecha + campo con los dos checkboxes
        $selectors[] =
            '<td align="right" class="helpdesk-filter-inactivity-label">' .
                // Si quieres un título puedes usar otro literal:
                // $AppUI->_('helpdesk_inactivity')
                '&nbsp;' .
            '</td>' .
            '<td class="helpdesk-filter-inactivity">' .
                '<label>' .
                    '<input type="checkbox" id="item_inactivity_return" name="item_inactivity_return" ' .
                    $returnChecked . ' value="inactivity_return" onclick="changeList(1);" /> ' .
                    $AppUI->_('helpdesk_inactivity_return') .
                '</label><br />' .
                '<label>' .
                    '<input type="checkbox" id="item_inactivity_close" name="item_inactivity_close" ' .
                    $closeChecked . ' value="inactivity_close" onclick="changeList(1);" /> ' .
                    $AppUI->_('helpdesk_inactivity_close') .
                '</label>' .
            '</td>';
    }
}



// Fin 39257 
//"Clean form" button
$selectors[] = '<td>&nbsp;</td><td align="left"><input type="button" class="button" value="Limpiar campos" name="cleanform" onclick="cleanForm();"></td>';

$where = getItemPerms();

if (count( $tarr )) {
    $where .=  ' AND ('.implode("\n AND ", $tarr).') ';
}

// Ini 28630
$sql = "SELECT hi.*, hs.status_name as status_name, "
// Fin 28630
." CONCAT(co.contact_first_name,' ',co.contact_last_name) assigned_fullname,
co.contact_email as assigned_email,
p.project_id,
p.project_name,
p.project_color_identifier, "
// Ini 2740
."
co3.contact_first_name as client_asignee_name,
co3.contact_last_name as client_asignee_lastname,
co3.contact_email as client_asignee_email
"
// Fin 2740
."FROM helpdesk_items hi
LEFT JOIN users u2 ON u2.user_id = hi.item_assigned_to
LEFT JOIN contacts co ON u2.user_contact = co.contact_id "
// Ini 2740
."
LEFT JOIN users u3 ON u3.user_id = hi.item_client_contact
LEFT JOIN contacts co3 ON u3.user_contact = co3.contact_id
"
// Fin 2740        		
." LEFT JOIN projects p ON p.project_id = hi.item_project_id "
// Ini 28630
." LEFT JOIN helpdesk_status hs ON hs.status_id = hi.item_status "
// Fin 28630
." WHERE $where
ORDER BY ";

// Do custom order by if needed, default at the end
if ($orderby == "project_name") {
    $sql .= "p.project_name";
} elseif ($orderby == "item_assigned_to") {
    $sql .= "assigned_fullname";
} elseif ($orderby == "item_updated") {
    $sql .= "hi.item_updated";
} else {
    $sql .= "hi.$orderby";
}
// Ascending or Descending
if ($orderdesc) {
    $sql .= " DESC";
}
// Pagination
$items_per_page = $HELPDESK_CONFIG['items_per_page'];

// Figure out number of total results, but do not retrieve
$total_results = db_num_rows(db_exec($sql));

// Figure out the offset
$offset = $page * $items_per_page;

// Limit the results to enable pagination
$sql .= " LIMIT $offset,$items_per_page";

// Get the actual, paginated results
$rows = db_loadList( $sql );

/*echo "<pre>";
print_r($rows);
echo "</pre>";*/

// Setup the title block

// Evitar "Undefined index" leyendo con valor por defecto
$reqProjectId = dPgetParam($_REQUEST, 'project_id', '');
$reqCompanyId = dPgetParam($_REQUEST, 'company_id', '');




?>
<div class="container-fluid helpdesk-wrapper ">

<h2 class="mb-1 d-flex align-items-center">
    <img src="./style/<?php echo $uistyle; ?>/images/helpdesk.png"
         alt="Help Desk"
         class="me-2 icon-helpdesk">
    Help Desk
</h2>
    <div class="helpdesk-panel">

        <?php
        // Solo mostramos el encabezado “bonito” cuando NO viene filtrado por proyecto/compañía
        if ($reqProjectId === '' && $reqCompanyId === '') {

            // Permiso para crear tickets (equivalente a hditemCreate)
            $canEdit = hditemCreate();

            // Acción actual, para marcar pestaña activa
            $currentAction = dPgetParam($_GET, 'a', '');

            $isHome     = ($currentAction === '' || $currentAction === 'index');
            $isList     = ($currentAction === 'list');
            $isReports  = ($currentAction === 'reports');
            ?>
            
            <div class="d-flex flex-column align-items-start mb-3 gap-2">
                
                <!-- Botón Nueva solicitud -->
                <?php if ($canEdit) : ?>
                    <form action="?m=helpdesk&a=addedit" method="post">
                        <button type="submit" class="btn btn-sm helpdesk-main-btn">
                            <?php echo $AppUI->_('helpdesk_newitem'); ?>
                        </button>
                    </form>
                <?php endif; ?>

                <!-- Título y submenú -->
                <nav class="helpdesk-submenujrg">
                    <a href="?m=helpdesk"
                    class="<?php echo $isHome ? 'active' : ''; ?>">
                        <?php echo $AppUI->_('helpdesk_home'); ?>
                    </a>
                    <span class="sep">|</span>

                    <a href="?m=helpdesk&a=list"
                    class="<?php echo $isList ? 'active' : ''; ?>">
                        <?php echo $AppUI->_('helpdesk_list'); ?>
                    </a>
                    <span class="sep">|</span>

                    <a href="?m=helpdesk&a=reports"
                    class="<?php echo $isReports ? 'active' : ''; ?>">
                        <?php echo $AppUI->_('reports'); ?>
                    </a>
                    <span class="sep">|</span>

                   
                </nav>

            </div>
            <?php
        }
        ?>

        <?php
            // Lectura segura para evitar "Undefined index"
            $reqProjectId = dPgetParam($_REQUEST, 'project_id', '');
            $reqCompanyId = dPgetParam($_REQUEST, 'company_id', '');

            // Solo mostrar el formulario cuando NO viene filtrado por proyecto/compañía
            if ($reqProjectId === '' && $reqCompanyId === '') {
                // Asegura que $selectors sea un arreglo
                if (!isset($selectors) || !is_array($selectors)) {
                    $selectors = [];
                }
                // Asegura que $fullaccess exista (si no, por defecto false)
                if (!isset($fullaccess)) {
                    $fullaccess = false;
                }
                ?>
                <div class="helpdesk-filter-card">
            <form name="filterFrm" action="index.php" method="get" enctype="application/x-www-form-urlencoded">
                <table cellpadding="2" cellspacing="1" class="std helpdesk-filter-table" width="100%">
                    <input type="hidden" name="m" value="<?php echo $m; ?>" />
                    <input type="hidden" name="a" value="<?php echo $a; ?>" />
                    <input type="hidden" class="fullaccess" value ="<?php echo $fullaccess ? '1' : '0'; ?>">
                    <tr>
                        <?php
                            $count = 1;
                            foreach ($selectors as $selector) {
                                echo $selector;
                                if ($count % 3 == 0) {
                                    echo "</tr>\n<tr>";
                                }
                                $count++;
                            }
                        ?>
                    </tr>
                </table>
            </form>
        </div>
                <?php
            }
        ?>
    </div>
</div>
<div class="container-fluid helpdesk-wrapper ">
    <div class="helpdesk-panel">
        <div class="helpdesk-table-wrapper">
        <table cellspacing="1" cellpadding="2" border="0" width="100%" class="helpdesk-table">
            <tr>
                <td align="right" nowrap="nowrap">&nbsp;</td>
                <th nowrap="nowrap"><?php echo sort_header("item_id", $AppUI->_('helpdeskHdlr_number')); ?></th>
            	<!-- <th nowrap="nowrap"><?php /* echo sort_header("item_external_id", $AppUI->_('helpdeskAdd_external_id')); */?></th>-->
                <th nowrap="nowrap"><?php echo sort_header("item_created", $AppUI->_('helpdesk_createdon')); ?></th>
                <th nowrap="nowrap"><?php echo sort_header("item_requestor", $AppUI->_('helpdeskAdd_requestor')); ?></th>
                <th nowrap="nowrap"><?php echo sort_header("item_title", $AppUI->_('helpdeskAdd_title')); ?></th>
                <th nowrap="nowrap"><?php echo sort_header("item_assigned_to", $AppUI->_('helpdeskAdd_assignedto')); ?></th>
        <!-- 		Ini 2740 -->
                <th nowrap="nowrap"><?php echo sort_header("item_client_contact", $AppUI->_('helpdeskAdd_clientContact')); ?></th>
        <!-- 		Fin 2740 -->
                <th nowrap="nowrap"><?php echo sort_header("item_status", $AppUI->_('Status')); ?></th>
                <th nowrap="nowrap"><?php echo sort_header("item_priority", $AppUI->_('helpdeskAdd_priority')); ?></th>
                <th nowrap="nowrap"><?php echo sort_header("item_updated", $AppUI->_('helpdesk_updated')); ?></th>
                <th nowrap="nowrap"><?php echo sort_header("project_name", $AppUI->_('Project')); ?></th>
            </tr>
            <?php
            $s = '';

            foreach ($rows as $row) {
                $canEdit = hditemEditable($row);

                /* We need to check if the user who requested the item is still in the
                system. Just because we have a requestor id does not mean we'll be
                able to retrieve a full name */

                $s .= $CR . '<form method="post">';
                $s .= $CR . '<tr>';
                $s .= $CR . '<td align="right" nowrap>';

                if ($canEdit) {
                    $s .= $CR . '<a href="?m=helpdesk&a=addedit&item_id='
                    . $row["item_id"]
                    . '">'
                    . dPshowImage("./images/icons/pencil.gif", 12, 12, "edit")
                    . '</a>&nbsp;';
                }

                $s .= $CR . '</td>';
                $s .= $CR . '<td nowrap="nowrap"><a href="./index.php?m=helpdesk&a=view&item_id='
                . $row["item_id"]
                . '">'
                . '<strong>'
                . $row["item_id"]
                . '</strong></a> '
                . dPshowImage (dPfindImage( 'ct'.$row["item_calltype"].'.png', $m ), 15, 17, '')
                . '</td>';

                $date = new CDate( $row['item_created'] );
                $s .= $CR . "<td nowrap>".$date->format( $format )."</td>";

                $s .= $CR . "<td nowrap align=\"center\">";
                if ($row["item_requestor_email"]) {
                    $s .= $CR . "<a href=\"mailto:".$row["item_requestor_email"]."\">"
                    . $row['item_requestor']
                    . "</a>";
                } else {
                    $s .= $CR . $row['item_requestor'];
                }
                $s .= $CR . "</td>";

                $s .= $CR . '<td width="99%"><a href="?m=helpdesk&a=view&item_id='
                . $row["item_id"]
                . '">'
                . htmlspecialchars(fix_db_text_utf8($row["item_title"]), ENT_QUOTES, 'UTF-8')
                . '</a></td>';
                
                $s .= $CR . "<td nowrap align=\"center\">";
                if ($row["assigned_email"]) {
                    $s .= $CR . "<a href=\"mailto:".$row["assigned_email"]."\">"
                    . $row['assigned_fullname']
                    . "</a>";
                } else {
                    $s .= $CR . $row['assigned_fullname'];
                }
                $s .= $CR . "</td>";
                
                $s .= $CR . '<td >';
                
                if ($row['client_asignee_email'] != "") {
                    $s .= $CR . '<a href="mailto:'.$row['client_asignee_email'].'"  title="Enviar correo a Responsable Cliente">'
                            . $row['client_asignee_name'] . " " . $row['client_asignee_lastname']
                            . "</a>";
                } else {
                    $s .= $CR . $row['client_asignee_name'] . " " . $row['client_asignee_lastname'];
                }
                $s .= '</td>';

                    $s .= $CR . '<td align="center" nowrap>' . $AppUI->_(@$row["status_name"]) . '</td>';
                

                $s .= $CR . '<td align="center" nowrap="nowrap">' . $AppUI->_($ipri[@$row["item_priority"]]) . '</td>';

                $dateu = new CDate( $row['item_updated'] );
                $s .= $CR . '<td align="center" nowrap>' . @$dateu->format($format) . '</td>';
                if($row['project_id']){
                    $projectLink = $row['project_name'];
                    if ($fullaccess) {
                        $projectLink = '<a href="./index.php?m=projects&a=view&project_id='
                                        . $row['project_id'].'" style="color: '
                                        . bestColor( @$row["project_color_identifier"] ).';">'
                                        . $row['project_name']
                                        .'</a>';
                    }
                    $s .= $CR . '<td align="center" style="background-color: #'
                    . $row['project_color_identifier']
                    . ';" nowrap>'.$projectLink.'</td>';
                } else {
                    $s .= $CR . '<td align="center">-</td>';
                }
                $s .= $CR . '</tr></form>';
            }

            print "$s\n";

            // Pagination
            $pages = 0;
            if ($total_results > $items_per_page) {
                $pages_per_side = $HELPDESK_CONFIG['pages_per_side'];
                $pages = ceil($total_results / $items_per_page) - 1;

                if ($page < $pages_per_side) {
                    $start = 0;
                } else {
                    $start = $page - $pages_per_side;
                }

                if ($page > ($pages - $pages_per_side)) {
                    $end = $pages;
                } else {
                    $end = $page + $pages_per_side;
                }

                print "<tr><td colspan=\"9\" align=\"center\">";
                $link = "?m=helpdesk&a=list".$addURL."&page=";

                if ($page > 0) {
                    print "<a href=\"{$link}0\">&larr; "
                    . $AppUI->_('helpdesk_listFirst')
                    . "</a>&nbsp;&nbsp;";

                    print "<a href=\"$link"
                    . ($page - 1)
                    . "\">&larr; "
                    . $AppUI->_('helpdesk_listPrev')
                    . "</a>&nbsp;&nbsp;";
                }

                for ($i = $start; $i <= $end; $i++) {
                    if ($i == $page) {
                        print " <b>".($i + 1)."</b> ";
                    } else {
                        print " <a href=\"$link$i\">"
                        . ($i + 1)
                        . "</a> ";
                    }
                }

                if ($page < $pages) {
                    print "&nbsp;&nbsp;<a href=\"$link"
                    . ($page + 1)
                    . "\">"
                    . $AppUI->_('helpdesk_listNext')
                    . "&rarr;</a>";

                    print "&nbsp;&nbsp;<a href=\"$link$pages\">"
                    . $AppUI->_('helpdesk_listLast')
                    . " &rarr;</a>";
                }

                print "</td></tr>";
            }
            ?>
        </table>
    
        <?php
        print "<center><small>$total_results "
        . (($total_results == 1) ? $AppUI->_('Item') : $AppUI->_('Items'))
        . " "
        . $AppUI->_('found');

        if ($pages > 0) {
            print ", "
            . ($pages + 1)
            . " "
            . $AppUI->_('Pages');
        }

        print "</small></center>";

            // Returns a header link used to sort results
            // TODO Probably need a better up/down arrow

        /**
         * Genera el encabezado de columna con enlace de ordenamiento.
         * Robusto para PHP 7.4 (sin Undefined index ni notices).
         *
         * @param string $field  Campo por el que se ordena
         * @param string $name   Texto visible del encabezado
         * @return string        HTML del link con la flecha de orden
         */
        function sort_header($field, $name)
        {
            // Lee orden actual: usa globals si existen; si no, cae a GET
            $orderby   = isset($GLOBALS['orderby'])   ? $GLOBALS['orderby']   : dPgetParam($_GET, 'orderby', '');
            $orderdesc = isset($GLOBALS['orderdesc']) ? (int)$GLOBALS['orderdesc'] : (int)dPgetParam($_GET, 'orderdesc', 0);

            // Evita "Undefined index" leyendo con default
            $projectId = dPgetParam($_REQUEST, 'project_id', '');
            $companyId = dPgetParam($_REQUEST, 'company_id', '');

            // Determina a dónde debe apuntar el link según el contexto
            if ($projectId === '' && $companyId === '') {
                // Vista general de helpdesk
                $base = '?m=helpdesk&a=list';
            } elseif ($projectId === '' && $companyId !== '') {
                // Vista de compañía
                $base = '?m=companies&a=view&company_id=' . (int)$companyId;
            } else {
                // Vista de proyecto
                $base = '?m=projects&a=view&project_id=' . (int)$projectId;
            }

            // Calcula el próximo orderdesc y decora con flecha si esta columna está activa
            $arrow    = '';
            $nextDesc = 0;
            if ($orderby === $field) {
                $nextDesc = $orderdesc ? 0 : 1;                // alterna entre DESC/ASC
                $arrow    = $orderdesc ? ' &uarr;' : ' &darr;'; // ↑ para DESC, ↓ para ASC
            }

            // Construye el link final (escapando el nombre visible)
            $link = '<a class="hdr" href="' . $base
                . '&orderby=' . urlencode($field)
                . '&orderdesc=' . $nextDesc
                . '">'
                . htmlspecialchars($name, ENT_QUOTES, 'UTF-8')
                . '</a>' . $arrow;

            return $link;
        }

        ?>
    </div>
</div>
